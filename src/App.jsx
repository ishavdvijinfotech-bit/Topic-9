import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import Checkout from "./Checkout";
import Form from "./Form";
import FormikAddressForm from "./FormikAddressForm";
import HookFormAddressForm from "./HookFormAddressForm";

function FormsPage() {
  return (
    <>
      <Form />
      <hr />
      <div className="container py-5">
        <h2 className="text-center mb-4">Formik vs React Hook Form</h2>
        <div className="row g-4">
          <div className="col-md-6">
            <FormikAddressForm />
          </div>
          <div className="col-md-6">
            <HookFormAddressForm />
          </div>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <>
      <nav className="navbar navbar-expand bg-light border-bottom">
        <div className="container">
          <NavLink className="navbar-brand fw-semibold" to="/checkout">
            Shop App
          </NavLink>
          <div className="navbar-nav">
            <NavLink className="nav-link" to="/checkout">
              Checkout
            </NavLink>
            <NavLink className="nav-link" to="/forms">
              Form examples
            </NavLink>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/forms" element={<FormsPage />} />
        <Route path="*" element={<Navigate to="/checkout" replace />} />
      </Routes>
    </>
  );
}

export default App;
