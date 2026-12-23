import express from 'express';

import {
  createLabel,
  deleteLabel,
  getLabels,
  updateLabel,
} from '../controllers/label.controller';

import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { labelSchema } from '@payflow/schemas';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Labels
 *   description: Labels that group installments
 */

/**
 * @swagger
 * /labels:
 *   get:
 *     summary: Get all labels of the logged-in user, oldest first
 *     tags: [Labels]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of labels (_id, name, color)
 */
router.get('/', protect, getLabels);

/**
 * @swagger
 * /labels:
 *   post:
 *     summary: Create a label
 *     tags: [Labels]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - color
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 30
 *               color:
 *                 type: string
 *                 example: '#3A9A55'
 *     responses:
 *       201:
 *         description: The new label
 *       400:
 *         description: Invalid body (LABEL_NAME_REQUIRED, LABEL_NAME_MAX_LENGTH, LABEL_COLOR_INVALID), or the name exists already, in upper or lower case (LABEL_EXISTS)
 */
router.post('/', protect, validate(labelSchema), createLabel);

/**
 * @swagger
 * /labels/{id}:
 *   put:
 *     summary: Change the name and color of a label
 *     tags: [Labels]
 *     security:
 *       - cookieAuth: []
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
 *             required:
 *               - name
 *               - color
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 30
 *               color:
 *                 type: string
 *                 example: '#3A9A55'
 *     responses:
 *       200:
 *         description: The changed label
 *       400:
 *         description: As for creating a label
 *       404:
 *         description: Label not found (LABEL_NOT_FOUND)
 */
router.put('/:id', protect, validate(labelSchema), updateLabel);

/**
 * @swagger
 * /labels/{id}:
 *   delete:
 *     summary: Delete a label and remove it from all installments
 *     tags: [Labels]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Label deleted (LABEL_DELETED)
 *       404:
 *         description: Label not found (LABEL_NOT_FOUND)
 */
router.delete('/:id', protect, deleteLabel);

export default router;
