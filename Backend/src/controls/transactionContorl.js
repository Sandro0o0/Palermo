const Transaction = require("../models/transaction");
const TransactionClass = require("../services/transaction");
const { StatusCodes } = require("http-status-codes");

// Error
const { CustomAPIError } = require("../errors/index");
const { GetFilter } = require("../services/date");

const getAll = async (req, res) => {
  try {
    const filter = GetFilter(req);
    const totalTransaction = await Transaction.countDocuments(filter);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const skip = (page - 1) * limit;
    const maxPage = Math.ceil(totalTransaction / limit);

    const result = await Transaction.find(filter)
      .limit(limit)
      .skip(skip)
      .populate({ path: "createdBy", select: "username _id role" });

    res.status(StatusCodes.OK).json({
      limit,
      max_page: maxPage,
      total_transaction: totalTransaction,
      data: result,
    });
  } catch (err) {
    console.log(err);
    throw new CustomAPIError(err.message, 500);
  }
};
const create = async (req, res) => {
  const { amount, ingredientId, transaction_type } = req.body;
  const user = req.user;

  if (!user) {
    throw new CustomAPIError("User Not Found", StatusCodes.NOT_FOUND);
  }

  if (!amount || !ingredientId) {
    throw new CustomAPIError(
      "please insert amount/ingredientId/transaction_type",
      StatusCodes.BAD_REQUEST,
    );
  }

  // Transaction input
  const transactionObj = {
    createdBy: user.userId,
    ingredient: ingredientId,
    transaction_type,
    amount,
  };

  const TransactionCreate = new TransactionClass(amount);

  const makeTransaction = {
    deposit: () => TransactionCreate.deposit(ingredientId),
    withdraw: () => TransactionCreate.withdraw(ingredientId),
  };

  const updateIngredient = await makeTransaction[transaction_type]();

  if (!updateIngredient.status) {
    throw new CustomAPIError(
      "Transaction unsuccsessful",
      StatusCodes.INTERNAL_SERVER_ERROR,
    );
  }

  // Transaction model create
  const createTransaction = await Transaction.create(transactionObj);
  if (!createTransaction) {
    throw new CustomAPIError(
      "log not created",
      StatusCodes.INTERNAL_SERVER_ERROR,
    );
  }

  // return Status
  res.status(StatusCodes.CREATED).json({
    status: updateIngredient.message,
    updatedIngredient: updateIngredient.data,
  });
};

module.exports = { create, getAll };
