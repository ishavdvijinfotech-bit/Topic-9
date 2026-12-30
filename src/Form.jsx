import { useRef, useState } from "react";

function Form() {
  const formRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file!");
        e.target.value = "";
        setPreview("");
        return;
      }

      const imageURL = URL.createObjectURL(file);
      setPreview(imageURL);
    } else {
      setPreview("");
    }
  };

  // Submit using FormData
  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData(formRef.current);

    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const image = formData.get("image");

    if (!image || !image.size) {
      alert("Please select a profile image!");
      return;
    }

    setSubmitted({
      name,
      email,
      password,
      imageName: image.name,
    });

    console.log("Form Data:");

    for (const [key, value] of formData.entries()) {
      console.log(key, value);
    }

    formRef.current.reset();
    setPreview("");
  };

  return (
    <div className="container py-5">
      <div
        className="card shadow p-4 mx-auto"
        style={{ maxWidth: "500px" }}
      >
        <h2 className="text-center mb-4">
          Uncontrolled Signup Form
        </h2>

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter password"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              Profile Image
            </label>

            <input
              type="file"
              name="image"
              accept="image/*"
              className="form-control"
              onChange={handleImageChange}
              required
            />
          </div>

          {preview && (
            <div className="mb-3 text-center">
              <h6>Image Preview</h6>

              <img
                src={preview}
                alt="Profile Preview"
                className="img-thumbnail"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                }}
              />
            </div>
          )}

          <button className="btn btn-primary w-100">
            Submit
          </button>
        </form>

        {submitted && (
          <div className="alert alert-success mt-3">
            <h5>Form Submitted Successfully!</h5>
            <p>Name: {submitted.name}</p>
            <p>Email: {submitted.email}</p>
            <p>Image: {submitted.imageName}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Form;
