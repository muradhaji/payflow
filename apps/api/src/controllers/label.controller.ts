import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import {
  ERROR_MESSAGES,
  labelNameKey,
  SUCCESS_MESSAGES,
  type Label as LabelResponse,
  type LabelInput,
} from '@payflow/schemas';

import { Installment } from '../models/installment.model';
import { Label, type ILabel } from '../models/label.model';

// A name that exists already is refused by the unique index; the error
// handler answers it with LABEL_EXISTS.

const labelBody = ({ _id, name, color }: ILabel): LabelResponse => ({
  _id: _id.toString(),
  name,
  color,
});

const fields = ({ name, color }: LabelInput) => ({
  name: name.trim(),
  nameKey: labelNameKey(name),
  color,
});

const notFound = (res: Response): void => {
  res.status(404).json({ message: ERROR_MESSAGES.LABEL.LABEL_NOT_FOUND });
};

export const getLabels = async (req: Request, res: Response): Promise<void> => {
  const labels = await Label.find({ user: req.user!._id }).sort({ _id: 1 });

  res.status(200).json(labels.map(labelBody));
};

export const createLabel = async (
  req: Request,
  res: Response
): Promise<void> => {
  const label = await Label.create({
    user: req.user!._id,
    ...fields(req.body),
  });

  res.status(201).json(labelBody(label));
};

export const updateLabel = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;

  const label = isValidObjectId(id)
    ? await Label.findOneAndUpdate(
        { _id: id, user: req.user!._id },
        fields(req.body),
        { returnDocument: 'after' }
      )
    : null;
  if (!label) return notFound(res);

  res.status(200).json(labelBody(label));
};

export const deleteLabel = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;

  const label = isValidObjectId(id)
    ? await Label.findOne({ _id: id, user: req.user!._id })
    : null;
  if (!label) return notFound(res);

  // First out of the installments, then the label itself: if the second step
  // fails, the label is still there and can be deleted again. The version goes
  // up as with every save, so an edit form opened before has to reload.
  await Installment.updateMany(
    { user: req.user!._id, labels: label._id },
    { $pull: { labels: label._id }, $inc: { __v: 1 } }
  );
  await label.deleteOne();

  res.status(200).json({ message: SUCCESS_MESSAGES.LABEL.LABEL_DELETED });
};
