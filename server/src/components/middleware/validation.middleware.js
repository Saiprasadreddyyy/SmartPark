
export const validate = (schema) => {
  return (req, res, next) => {

    const result = schema.safeParse(req.body);

    if (!result.success) {

      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: result.error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message
        }))
      });

    }

    req.body = result.data;

    next();
  };
};


export const validateParams = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation Failed",
                errors: result.error.issues.map((err) => ({
                    field: err.path.join("."),
                    message: err.message
                }))
            });
        }

        req.params = result.data;
        next();
    };
};
