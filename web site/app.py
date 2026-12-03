import re
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_REGEX = re.compile(r"^[+\d][\d\s\-().]{6,20}$")
URL_REGEX = re.compile(r"^https?://[^\s/$.?#].[^\s]*$", re.IGNORECASE)


def _clean(value: object) -> str:
    return str(value).strip() if value is not None else ""


@app.route("/")
@app.route("/startups/humandb")
def humandb_detail():
    """Render the standalone HumanDB Startup Detail Page prototype."""
    return render_template("humandb_detail.html")


@app.post("/api/enquiries/investment")
def submit_investment_enquiry():
    """
    Validate an investment interest enquiry.

    NOTE: Prototype mode — validates input only and does NOT persist data,
    process investments, or send emails. Connect your CRM / database / mailer here.
    """
    data = request.get_json(silent=True) or {}
    errors = {}

    investor_name = _clean(data.get("investor_name"))
    organization = _clean(data.get("organization"))
    email = _clean(data.get("email"))
    contact_number = _clean(data.get("contact_number"))
    investment_range = _clean(data.get("investment_range"))
    message = _clean(data.get("message"))

    if len(investor_name) < 2:
        errors["investor_name"] = "Please enter your full name (at least 2 characters)."
    if len(organization) < 2:
        errors["organization"] = "Please enter your organization or firm name."
    if not EMAIL_REGEX.match(email):
        errors["email"] = "Please provide a valid email address."
    if not PHONE_REGEX.match(contact_number):
        errors["contact_number"] = "Please provide a valid contact number."
    if not investment_range:
        errors["investment_range"] = "Please select an investment interest range."
    if len(message) < 15:
        errors["message"] = "Please include a brief message (at least 15 characters)."

    if errors:
        return jsonify({"ok": False, "errors": errors}), 400

    return jsonify(
        {
            "ok": True,
            "mode": "prototype_validation_only",
            "title": "Investment Enquiry Validated (Prototype Preview)",
            "message": (
                f"Thank you, {investor_name}. Your investment enquiry for {organization} "
                "passed validation. Submitting an enquiry does not guarantee funding or "
                "complete an investment."
            ),
            "integration_note": (
                "Backend integration required: Connect POST /api/enquiries/investment "
                "to your database and notification service to store and forward enquiries."
            ),
        }
    )


@app.post("/api/enquiries/mentor")
def submit_mentor_enquiry():
    """
    Validate a mentor contact or 'Become a Mentor' application.

    NOTE: Prototype mode — validates input only and does NOT store or email submissions.
    """
    data = request.get_json(silent=True) or {}
    errors = {}

    mode = _clean(data.get("mode")) or "become_mentor"
    full_name = _clean(data.get("full_name"))
    email = _clean(data.get("email"))
    background = _clean(data.get("background"))
    expertise = _clean(data.get("expertise"))
    years_experience = _clean(data.get("years_experience"))
    linkedin = _clean(data.get("linkedin"))
    message = _clean(data.get("message"))

    if len(full_name) < 2:
        errors["full_name"] = "Please enter your full name."
    if not EMAIL_REGEX.match(email):
        errors["email"] = "Please enter a valid email address."
    if len(background) < 3:
        errors["background"] = "Please enter your professional background or role."
    if not expertise:
        errors["expertise"] = "Please select or specify your area of expertise."

    try:
        years_val = int(years_experience)
        if years_val < 0 or years_val > 70:
            errors["years_experience"] = "Enter years of experience between 0 and 70."
    except ValueError:
        errors["years_experience"] = "Please enter a valid number for years of experience."

    if linkedin and not URL_REGEX.match(linkedin):
        errors["linkedin"] = "LinkedIn URL must start with http:// or https://."
    elif not linkedin:
        errors["linkedin"] = "Please provide your LinkedIn profile URL."

    if len(message) < 15:
        errors["message"] = "Please enter a message (at least 15 characters)."

    if errors:
        return jsonify({"ok": False, "errors": errors}), 400

    action_label = (
        "Mentor Connection Request"
        if mode == "contact_mentor"
        else "Become a Mentor Application"
    )
    return jsonify(
        {
            "ok": True,
            "mode": "prototype_validation_only",
            "title": f"{action_label} Validated (Prototype Preview)",
            "message": (
                f"Thank you, {full_name}. Your {action_label.lower()} passed validation "
                "and is ready for backend workflow connection."
            ),
            "integration_note": (
                "Backend integration required: Persist mentor profiles/enquiries in your "
                "database and trigger email notifications in POST /api/enquiries/mentor."
            ),
        }
    )


@app.post("/api/enquiries/collaborate")
def submit_collaboration_enquiry():
    """
    Validate business partner or organization collaboration enquiries.

    NOTE: Prototype mode — validates input only and does NOT store or email submissions.
    """
    data = request.get_json(silent=True) or {}
    errors = {}

    category = _clean(data.get("category")) or "General Enquiry"
    recipient = _clean(data.get("recipient")) or "HumanDB Team"
    full_name = _clean(data.get("full_name"))
    organization = _clean(data.get("organization"))
    email = _clean(data.get("email"))
    message = _clean(data.get("message"))

    if len(full_name) < 2:
        errors["full_name"] = "Please enter your name."
    if len(organization) < 2:
        errors["organization"] = "Please enter your company, role, or organization."
    if not EMAIL_REGEX.match(email):
        errors["email"] = "Please enter a valid email address."
    if len(message) < 12:
        errors["message"] = "Please share a brief message (at least 12 characters)."

    if errors:
        return jsonify({"ok": False, "errors": errors}), 400

    return jsonify(
        {
            "ok": True,
            "mode": "prototype_validation_only",
            "title": f"{category} Message Validated (Prototype Preview)",
            "message": (
                f"Thank you, {full_name} ({organization}). Your message for {recipient} "
                "passed frontend and Flask validation."
            ),
            "integration_note": (
                "Backend integration required: Connect POST /api/enquiries/collaborate "
                "to your CRM or email notification service."
            ),
        }
    )


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
