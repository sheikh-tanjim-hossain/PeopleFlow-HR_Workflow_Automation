const employeeModel = require("./../../model/employeeModel");

async function authVarifyController(req, res, next) {
  const userJWT = req.jwt;

  if (userJWT) {
    const user = await employeeModel
      .findOne({ _id: userJWT._id })
      .populate("role");

    res.status(200).send({
      _id: user._id,
      name: user.name,
      role: user.role.title,
    });
  } else {
    res.status(403).send("please login");
  }
}

module.exports = authVarifyController;
