const { CustomAPIError } = require("../errors/index");

// Import Models
const Product = require("../models/product");
const Category = require("../models/category");

// filter
const { GetFilter } = require("../services/date");
// import Status Codes
const { StatusCodes } = require("http-status-codes");

// Get all
const getAll = async (req, res) => {
  try {
    const filter = GetFilter(req);

    const totalProducts = await Product.countDocuments(filter);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const skip = (page - 1) * limit;
    const maxPage = Math.ceil(totalProducts / limit);

    const result = await Product.findAllWithAvailableAmount(
      skip,
      limit,
      filter,
    );

    res.status(200).json({
      totalProducts,
      limit,
      page,
      maxPage,
      data: result,
    });
  } catch (err) {
    console.error(err);
  }
};
// Get Single
const getSingle = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findOne({ _id: id });
  if (!product) {
    throw new CustomAPIError("Product Not Found", 404);
  }
  // const getAvailableAmount = await product.getAvailableAmount();
  res.status(200).json({
    product,
    // availableAmount: getAvailableAmount,
  });
};

// Create Product
const create = async (req, res) => {
  // import data from request body
  const { title, description, category, image, requirements } = req.body;

  // check if valued are provided
  if (!title || !description || !category || !requirements) {
    throw new CustomAPIError(
      "Please Provide  title, price:{original}, description, discount_percentage, category, requirements",
      400,
    );
  }

  // check if body provided price
  if (!req.body.price) {
    throw new CustomAPIError("Provide price: {original:123}", 400);
  }

  const { original, discount_percentage } = req.body.price;
  const categoryDoc = await Category.createCategory(category);
  // product Create obj
  const productObj = {
    title: title.toLowerCase().trim(),
    description,
    price: { original, discount_percentage },
    category: categoryDoc._id,
    image,
    requirements,
  };
  let product = await Product.create(productObj);

  // get expanded value of ingredient
  await product.populate({
    path: "requirements.ingredient",
    select: "amount title",
  });

  // update product stock by calculating from requirements
  product.stock = await product.getAvailableAmount();
  res.status(200).json({
    product,
  });
};

// Update Product
const updateproduct = async (req, res, next) => {
  try {
    // create variable for body
    if (!req.body) {
      throw new CustomAPIError("this request requires body", 400);
    }
    let {
      title,
      description,
      requirements,
      category,
      price,
      active,
      image,
      low_stock_amount,
    } = req.body;

    // id of document ment to be modifed
    const { id } = req.params;

    // validate variables
    const updateObj = {
      title: title.toLowerCase(),
      description,
      requirements,
      category,
      price: {
        original: price.original,
        discount_percentage: price.discount_percentage,
      },
      active,
      image,
      low_stock_amount,
    };

    // create request
    const product = await Product.findOneAndUpdate({ _id: id }, updateObj, {
      returnDocument: "after",
      runValidators: true,
    });
    // validate request
    if (!product) {
      throw new CustomAPIError(
        "Request Failed",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
    // Add response
    res.status(StatusCodes.OK).json(product);
  } catch (err) {
    console.log(err);
    next(err);
  }
};

// low on stock items request (GET)
const getLowStock = async (req, res) => {
  // get filter
  const filter = GetFilter(req);

  // send request
  const product = await Product.find({
    ...filter,
    $expr: { $lt: ["$stock", "$low_stock_amount"] },
  });

  if (!product) {
    throw new CustomAPIError("bad request", StatusCodes.BAD_REQUEST);
  }

  res.status(StatusCodes.OK).json(product);
};

const deactivate = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findOneAndUpdate(
    { _id: id },
    {
      $set: { active: false },
    },
    { runValidators: true },
  );
  if (!product) {
    throw new CustomAPIError(
      "Request Failed",
      StatusCodes.INTERNAL_SERVER_ERROR,
    );
  }

  res
    .status(StatusCodes.OK)
    .json({ message: "Product successfuly deactivated" });
};

module.exports = {
  create,
  getSingle,
  getAll,
  getLowStock,
  updateproduct,
  deactivate,
};
