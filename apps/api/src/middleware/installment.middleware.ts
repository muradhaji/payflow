import { Request, Response, NextFunction } from 'express';
import { isValidObjectId } from 'mongoose';

import { Installment } from '../models/installment.model';

import { ERROR_MESSAGES } from '@payflow/schemas';

export const checkInstallmentExists = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    res
      .status(404)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.INSTALLMENT_NOT_FOUND });
    return;
  }

  const installment = await Installment.findOne({
    _id: id,
    user: req.user!._id,
  });

  if (!installment) {
    res
      .status(404)
      .json({ message: ERROR_MESSAGES.INSTALLMENT.INSTALLMENT_NOT_FOUND });
    return;
  }

  req.installment = installment;

  next();
};
