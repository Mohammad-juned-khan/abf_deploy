import * as yup from "yup";

export const designationSchema = yup.object().shape({
  designation_name: yup
    .string()
    .trim()
    // .required("Designation name is required")
    .matches(
      /^[A-Za-z\s]{2,50}$/,
      {
        message: "Designation name must contain only letters (2-50 characters)",
        excludeEmptyString: true,
      }
    ),

  designation_description: yup
    .string()
    .trim()
    // .required("Description is required")
    .min(5, "Description must be at least 5 characters")
    .max(200, "Description cannot exceed 200 characters"),

  department: yup
    .string()
    .trim()
    // .required("Department is required")
    .matches(
      /^[A-Za-z\s]{2,50}$/,
      {
        message: "Department must contain only letters (2-50 characters)",
        excludeEmptyString: true,
      }
    ),

  is_active: yup.boolean(),
});
