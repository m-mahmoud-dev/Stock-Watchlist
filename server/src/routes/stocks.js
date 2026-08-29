import express from 'express';
import { searchStocks, getStockDetails } from '../controllers/stocksController.js';

const router = express.Router();

router.get('/search', searchStocks);
router.get('/:symbol', getStockDetails);

export default router;