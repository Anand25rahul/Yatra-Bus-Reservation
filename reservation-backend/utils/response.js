const response = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    statusCode,
    message,
    data
  });
};

const success = (res, message, data = null, code = 200) => {
  return response(res, code, message, data);
};

const error = (res, message, code = 400) => {
  return response(res, code, message, null);
};

module.exports = { success, error };
