import { useState } from "react";

/* ---------- constants ---------- */
const DEPARTMENTS = ["Engineering", "Design", "Human Resources", "Finance", "Marketing", "Operations"];
const SKILLS = ["JavaScript", "React", "Node.js", "SQL", "UI Design", "Communication"];
const GENDERS = ["Male", "Female", "Other"];

const EMPTY_FORM = {
  name: "",
  email: "",
  mobile: "",
  department: "",
  designation: "",
  joiningDate: "",
  gender: "",
  skills: [],
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_REGEX = /^\+?\d{10,13}$/;

/* ---------- validation (one rule per field) ---------- */
function validateField(name, value) {
  switch (name) {
    case "name":
      if (!value.trim()) return "Enter the employee's full name.";
      if (value.trim().length < 3) return "Name must be at least 3 characters.";
      return "";
    case "email":
      if (!value.trim()) return "Enter an email address.";
      if (!EMAIL_REGEX.test(value.trim())) return "Enter a valid email, like name@company.com.";
      return "";
    case "mobile":
      if (!value.trim()) return "Enter a mobile number.";
      if (!MOBILE_REGEX.test(value.trim())) return "Use 10 to 13 digits, with an optional leading +.";
      return "";
    case "department":
      return value ? "" : "Choose a department.";
    case "designation":
      return value.trim() ? "" : "Enter a designation.";
    case "joiningDate":
      return value ? "" : "Pick a joining date.";
    case "gender":
      return value ? "" : "Select a gender.";
    case "skills":
      return value.length ? "" : "Select at least one skill.";
    default:
      return "";
  }
}

function validateForm(data) {
  const errors = {};
  Object.keys(EMPTY_FORM).forEach((key) => {
    const message = validateField(key, data[key]);
    if (message) errors[key] = message;
  });
  return errors;
}

/* ---------- component ---------- */
export default function EmployeeRegistration() {
  const [formData, setFormData] = useState(EMPTY_FORM); // controlled form state
  const [errors, setErrors] = useState({});
  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  /* One change handler for text, email, date, select, radio */
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // clear the error as soon as the user starts fixing the field
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    setMessage("");
  };

  /* Checkbox group: add or remove a skill */
  const handleSkillChange = (event) => {
    const { value, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      skills: checked ? [...prev.skills, value] : prev.skills.filter((s) => s !== value),
    }));
    if (errors.skills) setErrors((prev) => ({ ...prev, skills: "" }));
    setMessage("");
  };

  /* Validate a single field when the user leaves it */
  const handleBlur = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault(); // stop the browser's full-page submit

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setMessage("");
      return;
    }

    const cleaned = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      designation: formData.designation.trim(),
    };

    if (editingId) {
      setEmployees((prev) => prev.map((emp) => (emp.id === editingId ? { ...cleaned, id: editingId } : emp)));
      setMessage(`${cleaned.name}'s record was updated.`);
    } else {
      setEmployees((prev) => [...prev, { ...cleaned, id: Date.now() }]);
      setMessage(`${cleaned.name} was registered successfully.`);
    }
    resetForm();
  };

  /* Event handlers that receive an argument (the employee id / object) */
  const handleEdit = (employee) => {
    setFormData({ ...employee });
    setEditingId(employee.id);
    setErrors({});
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    const target = employees.find((emp) => emp.id === id);
    if (!window.confirm(`Delete ${target.name}?`)) return;
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    if (editingId === id) resetForm();
    setMessage(`${target.name} was deleted.`);
  };

  const fieldClass = (name) => (errors[name] ? "field has-error" : "field");

  return (
    <div className="er-page">
      <style>{css}</style>

      <header className="er-header">
        <h1>Employee registration</h1>
        <p>Add new hires, then review, edit or remove them in the register below.</p>
      </header>

      <form className="er-form" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? "Edit employee" : "New employee"}</h2>

        {message && (
          <div className="success" role="status">
            {message}
          </div>
        )}

        <div className="grid">
          <div className={fieldClass("name")}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Ayesha Khan"
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className={fieldClass("email")}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="ayesha@company.com"
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className={fieldClass("mobile")}>
            <label htmlFor="mobile">Mobile</label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              value={formData.mobile}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="03001234567"
              aria-invalid={!!errors.mobile}
            />
            {errors.mobile && <span className="error">{errors.mobile}</span>}
          </div>

          <div className={fieldClass("department")}>
            <label htmlFor="department">Department</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errors.department}
            >
              <option value="">Select a department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {errors.department && <span className="error">{errors.department}</span>}
          </div>

          <div className={fieldClass("designation")}>
            <label htmlFor="designation">Designation</label>
            <input
              id="designation"
              name="designation"
              type="text"
              value={formData.designation}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Frontend Developer"
              aria-invalid={!!errors.designation}
            />
            {errors.designation && <span className="error">{errors.designation}</span>}
          </div>

          <div className={fieldClass("joiningDate")}>
            <label htmlFor="joiningDate">Joining date</label>
            <input
              id="joiningDate"
              name="joiningDate"
              type="date"
              value={formData.joiningDate}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errors.joiningDate}
            />
            {errors.joiningDate && <span className="error">{errors.joiningDate}</span>}
          </div>

          <fieldset className={fieldClass("gender")}>
            <legend>Gender</legend>
            <div className="options">
              {GENDERS.map((g) => (
                <label key={g} className="choice">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={formData.gender === g}
                    onChange={handleChange}
                  />
                  {g}
                </label>
              ))}
            </div>
            {errors.gender && <span className="error">{errors.gender}</span>}
          </fieldset>

          <fieldset className={fieldClass("skills")}>
            <legend>Skills</legend>
            <div className="options">
              {SKILLS.map((s) => (
                <label key={s} className="choice">
                  <input
                    type="checkbox"
                    name="skills"
                    value={s}
                    checked={formData.skills.includes(s)}
                    onChange={handleSkillChange}
                  />
                  {s}
                </label>
              ))}
            </div>
            {errors.skills && <span className="error">{errors.skills}</span>}
          </fieldset>
        </div>

        <div className="actions">
          <button type="submit" className="btn primary">
            {editingId ? "Save changes" : "Register employee"}
          </button>
          <button type="button" className="btn" onClick={() => { resetForm(); setMessage(""); }}>
            {editingId ? "Cancel edit" : "Reset form"}
          </button>
        </div>
      </form>

      <section className="er-table">
        <h2>Employee register ({employees.length})</h2>
        {employees.length === 0 ? (
          <p className="empty">No employees yet. Register the first one using the form above.</p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Joined</th>
                  <th>Gender</th>
                  <th>Skills</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className={emp.id === editingId ? "editing" : ""}>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.mobile}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.joiningDate}</td>
                    <td>{emp.gender}</td>
                    <td>{emp.skills.join(", ")}</td>
                    <td className="row-actions">
                      <button className="btn small" onClick={() => handleEdit(emp)}>
                        Edit
                      </button>
                      <button className="btn small danger" onClick={() => handleDelete(emp.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- styles ---------- */
const css = `
.er-page{--ink:#1d2433;--muted:#5d6678;--line:#d9dde5;--paper:#f6f7f9;--card:#fff;--accent:#1f5fbf;--err:#b42318;--ok:#146c43;
  font-family:"Segoe UI",system-ui,sans-serif;color:var(--ink);background:var(--paper);min-height:100vh;padding:32px 20px 56px;box-sizing:border-box}
.er-page *{box-sizing:border-box}
.er-header,.er-form,.er-table{max-width:960px;margin:0 auto}
.er-header{margin-bottom:24px}
.er-header h1{margin:0 0 6px;font-size:1.9rem;letter-spacing:-.01em}
.er-header p{margin:0;color:var(--muted)}
.er-form,.er-table{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:24px}
.er-table{margin-top:24px}
h2{margin:0 0 16px;font-size:1.2rem}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 20px}
@media(max-width:640px){.grid{grid-template-columns:1fr}}
.field,fieldset{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;border:0;min-width:0}
label,legend{font-size:.9rem;font-weight:600;padding:0}
input[type=text],input[type=email],input[type=tel],input[type=date],select{
  font:inherit;padding:9px 11px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)}
input:focus-visible,select:focus-visible,.btn:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.has-error input[type=text],.has-error input[type=email],.has-error input[type=tel],.has-error input[type=date],.has-error select{border-color:var(--err)}
.error{color:var(--err);font-size:.85rem}
.options{display:flex;flex-wrap:wrap;gap:8px 18px}
.choice{display:flex;align-items:center;gap:6px;font-weight:400}
.success{background:#e6f4ec;color:var(--ok);border:1px solid #b7dfc8;padding:10px 14px;border-radius:6px;margin-bottom:18px}
.actions{display:flex;gap:10px;margin-top:24px}
.btn{font:inherit;padding:9px 16px;border-radius:6px;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
.btn:hover{background:#eef0f4}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
.btn.primary:hover{background:#184f9f}
.btn.small{padding:4px 10px;font-size:.85rem}
.btn.danger{color:var(--err);border-color:#e9b7b2}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.9rem}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}
th{background:var(--paper);white-space:nowrap}
tr.editing td{background:#eef4fd}
.row-actions{display:flex;gap:6px;white-space:nowrap}
.empty{color:var(--muted);margin:0}
`;
