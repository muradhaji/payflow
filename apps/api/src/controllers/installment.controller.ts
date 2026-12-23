import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { IMonthlyPayment, Installment } from '../models/installment.model';
import { Label } from '../models/label.model';
import {
  ERROR_MESSAGES,
  isPaidInOrder,
  SUCCESS_MESSAGES,
  type MonthlyPaymentInput,
  type SetPaymentsPaidInput,
} from '@payflow/schemas';

// The sent labels, each once, or null if one is not a label of the user
// (spec 021).
const ownLabels = async (
  user: Types.ObjectId,
  sent: string[]
): Promise<Types.ObjectId[] | null> => {
  const ids = [...new Set(sent.map((id) => id.toLowerCase()))].map(
    (id) => new Types.ObjectId(id)
  );
  if (ids.length === 0) return ids;

  const found = await Label.countDocuments({ _id: { $in: ids }, user });
  return found === ids.length ? ids : null;
};

const unknownLabel = (res: Response): void => {
  res.status(400).json({ message: ERROR_MESSAGES.LABEL.LABEL_NOT_FOUND });
};

export const createInstallment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, amount, monthCount, startDate, monthlyPayments } = req.body;

    const labels = await ownLabels(req.user!._id, req.body.labels ?? []);
    if (!labels) return unknownLabel(res);

    // The server owns the paid state (spec 005): every payment starts
    // unpaid with a new id, whatever the request sends besides date and amount.
    const installment = await Installment.create({
      user: req.user!._id,
      title: title.trim(),
      amount,
      monthCount,
      startDate,
      monthlyPayments: (monthlyPayments as MonthlyPaymentInput[]).map(
        ({ date, amount }) => ({ date, amount })
      ),
      labels,
    });

    res.status(201).json(installment);
  } catch (error) {
    console.error('Create installment error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};

export const getInstallments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const installments = await Installment.find({ user: req.user?._id }).sort({
      createdAt: -1,
    });

    res.status(200).json(installments);
  } catch (error) {
    console.error('Get installments error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};

export const getInstallmentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    res.status(200).json(req.installment);
  } catch (error) {
    console.error('Get installment by ID error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};

type SentPayment = MonthlyPaymentInput & { _id?: unknown; paid?: unknown };

// The new schedule of an update, or null if it would change a paid payment
// (spec 005). Paid payments must come back by _id with the same date and
// amount, none may be left out, and no payment can become paid. The server
// keeps their paid state and paid date as stored; unpaid payments are taken
// as sent (keeping their _id if it is one of the stored unpaid payments).
function nextSchedule(
  stored: IMonthlyPayment[],
  sent: SentPayment[]
): IMonthlyPayment[] | null {
  const byId = new Map(stored.map((p) => [p._id!.toString(), p]));
  const next: IMonthlyPayment[] = [];

  for (const payment of sent) {
    const match =
      typeof payment._id === 'string' ? byId.get(payment._id) : undefined;

    if (match?.paid) {
      const unchanged =
        payment.paid !== false &&
        match.date === payment.date &&
        +payment.amount.toFixed(2) === +match.amount.toFixed(2);
      if (!unchanged) return null;
      next.push(match);
    } else {
      if (payment.paid === true) return null;
      next.push({
        ...(match ? { _id: match._id } : {}),
        date: payment.date,
        amount: payment.amount,
        paid: false,
        paidDate: null,
      });
    }
  }

  const keptPaid = next.filter((p) => p.paid).length;
  if (keptPaid !== stored.filter((p) => p.paid).length) return null;

  return next;
}

export const updateInstallment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { title, amount, startDate, monthCount, monthlyPayments, version } =
    req.body;

  const installment = req.installment!;

  // The version (__v) the client last saw. Missing counts as stale: the
  // client must reload before it can save.
  if (version !== installment.__v) {
    res
      .status(409)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.INSTALLMENT_CHANGED });
    return;
  }

  const schedule = nextSchedule(installment.monthlyPayments, monthlyPayments);

  if (!schedule) {
    res
      .status(400)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.PAID_PAYMENT_LOCKED });
    return;
  }

  // Left out: the stored ones stay, so an older web app can't remove them.
  if (req.body.labels) {
    const labels = await ownLabels(req.user!._id, req.body.labels);
    if (!labels) return unknownLabel(res);
    installment.labels = labels;
  }

  installment.title = title.trim();
  installment.amount = amount;
  installment.monthCount = monthCount;
  installment.startDate = startDate;
  installment.monthlyPayments = schedule;

  await installment.save();

  res.status(200).json(installment);
};

// Sets the paid state of the named payments (spec 005). Safe to repeat: a
// payment that is already paid keeps its paid date. All or nothing: every
// payment is checked before anything is saved.
export const setPaymentsPaid = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { paid, payments } = req.body as SetPaymentsPaidInput;

  const installmentIds = [...new Set(payments.map((p) => p.installmentId))];
  const installments = await Installment.find({
    _id: { $in: installmentIds },
    user: req.user!._id,
  });
  const byId = new Map(installments.map((i) => [i._id.toString(), i]));

  const found = payments.every(({ installmentId, paymentId }) =>
    byId
      .get(installmentId)
      ?.monthlyPayments.some((p) => p._id?.toString() === paymentId)
  );

  if (!found) {
    res
      .status(404)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.PAYMENT_NOT_FOUND });
    return;
  }

  const now = new Date();

  for (const { installmentId, paymentId } of payments) {
    const payment = byId
      .get(installmentId)!
      .monthlyPayments.find((p) => p._id?.toString() === paymentId)!;

    if (paid && !payment.paid) payment.paidDate = now;
    if (!paid) payment.paidDate = null;
    payment.paid = paid;
  }

  const changed = installmentIds.map((id) => byId.get(id)!);

  // Paid and cancelled in order (spec 007): in each installment the paid
  // payments must stay its earliest months. Checked before anything is saved.
  const inOrder = changed.every((installment) =>
    isPaidInOrder(
      installment.monthlyPayments.map((p) => ({
        _id: p._id!.toString(),
        date: p.date,
        paid: p.paid,
      }))
    )
  );

  if (!inOrder) {
    res
      .status(400)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.PAYMENTS_NOT_IN_ORDER });
    return;
  }

  await Promise.all(changed.map((installment) => installment.save()));

  res.status(200).json(changed);
};

export const deleteInstallment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await Installment.deleteOne({
      _id: req.installment!._id,
      user: req.user?._id,
    });

    res
      .status(200)
      .json({ message: SUCCESS_MESSAGES.INSTALLMENT.INSTALLMENT_DELETED });
  } catch (error) {
    console.error('Delete installment error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};
