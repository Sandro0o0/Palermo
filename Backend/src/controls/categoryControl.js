const CustomAPIError = require("../errors/customAPI");
const { StatusCodes } = require("http-status-codes");

const Category = require("../models/category");
const { GetFilter } = require("../services/date");

const getAll = async (req, res) => {
  try {
    // const filter = GetFilter(req);
    const totalCategory = await Category.countDocuments({});

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const skip = (page - 1) * limit;
    const maxPage = Math.ceil(totalCategory / limit);

    const result = await Category.find({}).limit(limit).skip(skip);

    res.status(StatusCodes.OK).json({
      limit,
      max_page: maxPage,
      total_category: totalCategory,
      data: result,
    });
  } catch (err) {
    console.log(err);
    // throw new Error(err);
  }
};
const getSingle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await Category.findById({ _id: id });

    res.status(StatusCodes.OK).json(result);
  } catch (err) {
    console.log(err.message);
    throw new CustomAPIError(err.message, 500, next);
  }
};

const create = async (req, res) => {
  if (!req.body) {
    throw new CustomAPIError("provide body", 400);
  }
  const { title } = req.body;

  // Find if category exists
  const findCategory = await Category.findOne({ title });

  if (findCategory) {
    throw new CustomAPIError("category already exists", 400);
  }
  const category = await Category.createCategory(title);
  console.log(req.body);

  if (!category) {
    throw new CustomAPIError("something went wrong", 500);
  }
  res.status(200).json(category);
};

// Coming Soon...
const deactivate = async (req, res) => {
  const { id } = req.params;

  const category = await Category.findOneAndUpdate(
    { _id: id },
    {
      $set: { active: false },
    },
    { returnDocument: "after" },
  );

  if (!category) {
    throw new CustomAPIError(
      "Request Failed",
      StatusCodes.INTERNAL_SERVER_ERROR,
    );
  }
  res.status(StatusCodes.OK).json(category);
};

module.exports = { create, getAll, getSingle };
