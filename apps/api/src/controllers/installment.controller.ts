import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { IInstallment, Installment } from '../models/installment.model';
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  type MonthlyPaymentInput,
  type SetPaymentsPaidInput,
} from '@payflow/schemas';

export const createInstallment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, amount, monthCount, startDate, monthlyPayments } = req.body;

    // The server owns the paid state (spec 005): every payment starts
    // unpaid with a new id, whatever the request sends besides date and amount.
    const installment = await Installment.create({
      user: req.user!._id,
      title,
      amount,
      monthCount,
      startDate,
      monthlyPayments: (monthlyPayments as MonthlyPaymentInput[]).map(
        ({ date, amount }) => ({ date, amount })
      ),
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

export const updateInstallment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, amount, startDate, monthCount, monthlyPayments } = req.body;

    const installment = req.installment!;

    installment.title = title;
    installment.amount = amount;
    installment.monthCount = monthCount;
    installment.startDate = startDate;
    installment.monthlyPayments = monthlyPayments;

    await installment.save();

    res.status(200).json(installment);
  } catch (error) {
    console.error('Update installment error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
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
