import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setToken } from "../api/api";

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post("/auth/register", form);
      setToken(response.data.token);
      navigate("/notes");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Не вдалося виконати реєстрацію"
      );
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Реєстрація користувача</h1>

        <label>
          Ім’я
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Введіть ім’я"
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Введіть email"
          />
        </label>

        <label>
          Пароль
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Мінімум 6 символів"
          />
        </label>

        <button type="submit">Зареєструватися</button>

        {message && <p className="error-message">{message}</p>}

        <p className="auth-link">
          Уже є акаунт? <Link to="/login">Увійти</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;