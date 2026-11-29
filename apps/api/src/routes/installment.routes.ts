import express from 'express';

import {
  createInstallment,
  deleteInstallment,
  getInstallmentById,
  getInstallments,
  togglePaymentStatus,
  updateInstallment,
  setPaymentsPaid,
} from '../controllers/installment.controller';

import { protect } from '../middleware/auth.middleware';
import { checkInstallmentExists } from '../middleware/installment.middleware';
import { validate } from '../middleware/validate.middleware';
import { installmentSchema, setPaymentsPaidSchema } from '@payflow/schemas';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Installments
 *   description: Installment management
 */

/**
 * @swagger
 * /installments:
 *   post:
 *     summary: Create a new installment
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - amount
 *               - monthCount
 *               - startDate
 *               - monthlyPayments
 *             properties:
 *               title:
 *                 type: string
 *               amount:
 *                 type: number
 *               monthCount:
 *                 type: number
 *               startDate:
 *                 type: string
 *                 format: date
 *               monthlyPayments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - date
 *                     - amount
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                     amount:
 *                       type: number
 *     responses:
 *       201:
 *         description: Installment created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', protect, validate(installmentSchema), createInstallment);

/**
 * @swagger
 * /installments/toggle:
 *   post:
 *     summary: Toggle payment status of monthly payments
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - installmentId
 *                 - paymentId
 *               properties:
 *                 installmentId:
 *                   type: string
 *                 paymentId:
 *                   type: string
 *     responses:
 *       200:
 *         description: Payments toggled successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Installment not found
 */
router.post('/toggle', protect, togglePaymentStatus);

/**
 * @swagger
 * /installments/payments:
 *   patch:
 *     summary: Set the paid state of monthly payments
 *     description: >-
 *       Sets (does not flip) the paid state, so the same request twice gives
 *       the same result. The server sets the paid date; a payment that is
 *       already paid keeps it. If any named payment is missing, nothing changes.
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paid
 *               - payments
 *             properties:
 *               paid:
 *                 type: boolean
 *               payments:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - installmentId
 *                     - paymentId
 *                   properties:
 *                     installmentId:
 *                       type: string
 *                     paymentId:
 *                       type: string
 *     responses:
 *       200:
 *         description: The changed installments
 *       400:
 *         description: Invalid body (PAID_REQUIRED, PAID_BOOLEAN, UPDATE_PAYMENTS_ARRAY, PAYMENT_ITEM_INVALID with index)
 *       404:
 *         description: A named payment does not exist (PAYMENT_NOT_FOUND); nothing changed
 */
router.patch(
  '/payments',
  protect,
  validate(setPaymentsPaidSchema),
  setPaymentsPaid
);

/**
 * @swagger
 * /installments:
 *   get:
 *     summary: Get all installments for the logged-in user
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of installments
 */
router.get('/', protect, getInstallments);

/**
 * @swagger
 * /installments/{id}:
 *   get:
 *     summary: Get a single installment by ID
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Installment found
 *       404:
 *         description: Installment not found
 */
router.get('/:id', protect, checkInstallmentExists, getInstallmentById);

/**
 * @swagger
 * /installments/{id}:
 *   put:
 *     summary: Update an installment
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               amount:
 *                 type: number
 *               monthCount:
 *                 type: number
 *               startDate:
 *                 type: string
 *                 format: date
 *               monthlyPayments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                     amount:
 *                       type: number
 *                     paid:
 *                       type: boolean
 *                     paidDate:
 *                       type: string
 *                       format: date
 *     responses:
 *       200:
 *         description: Installment updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Installment not found
 */
router.put(
  '/:id',
  protect,
  checkInstallmentExists,
  validate(installmentSchema),
  updateInstallment
);

/**
 * @swagger
 * /installments/{id}:
 *   delete:
 *     summary: Delete an installment
 *     tags: [Installments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Installment deleted successfully
 *       404:
 *         description: Installment not found
 */
router.delete('/:id', protect, checkInstallmentExists, deleteInstallment);

export default router;
