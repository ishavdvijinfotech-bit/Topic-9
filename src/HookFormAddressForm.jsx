
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const validationSchema = z
  .object({
    email: z.string()
      .min(1, "Email is required")
      .email("Enter a valid email address"),

    mobile: z.string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),

    pincode: z.string()
      .regex(/^\d{6}$/, "PIN code must contain exactly 6 digits"),

    password: z.string()
      .min(6, "Password must be at least 6 characters"),

    confirmPassword: z.string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function HookFormAddressForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(validationSchema),
  });

  const onSubmit = (data) => {
    alert("Zod form submitted successfully!");
    console.log(data);
  };

  return (
    <div className="card p-3">
      <h4>React Hook Form + Zod</h4>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label>Email</label>
          <input className="form-control" {...register("email")} />
          {errors.email && (
            <small className="text-danger">{errors.email.message}</small>
          )}
        </div>

        <div className="mb-3">
          <label>Indian Mobile Number</label>
          <input className="form-control" {...register("mobile")} />
          {errors.mobile && (
            <small className="text-danger">{errors.mobile.message}</small>
          )}
        </div>

        <div className="mb-3">
          <label>6-digit PIN Code</label>
          <input className="form-control" {...register("pincode")} />
          {errors.pincode && (
            <small className="text-danger">{errors.pincode.message}</small>
          )}
        </div>

        <div className="mb-3">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            {...register("password")}
          />
          {errors.password && (
            <small className="text-danger">{errors.password.message}</small>
          )}
        </div>

        <div className="mb-3">
          <label>Confirm Password</label>
          <input
            type="password"
            className="form-control"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <small className="text-danger">
              {errors.confirmPassword.message}
            </small>
          )}
        </div>

        <button className="btn btn-success" type="submit">
          Submit
        </button>
      </form>
    </div>
  );
}

export default HookFormAddressForm;