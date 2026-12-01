export class ContactForm extends HTMLElement {
  connectedCallback() {
    this.form = this.querySelector('form');
    if (!this.form) return;
    this.form.noValidate = true;
    this.form.addEventListener('submit', this.submit);
  }

  disconnectedCallback() {
    this.form?.removeEventListener('submit', this.submit);
    if (this.form) this.form.noValidate = false;
  }

  validate(field, requiredMessage, invalidMessage) {
    const error = field.parentElement.querySelector('.help');
    error.textContent = field.validity.valueMissing
      ? requiredMessage
      : field.validity.valid ? '' : invalidMessage;
    field.setAttribute('aria-invalid', String(!field.validity.valid));
    return field.validity.valid;
  }

  notify(type, message) {
    this.dispatchEvent(new CustomEvent('contact-result', {
      bubbles: true,
      detail: { type, message },
    }));
  }

  submit = async (event) => {
    event.preventDefault();
    if (this.sending) return;

    const { email, message } = this.form.elements;
    const validEmail = this.validate(email, 'Proszę podać e-mail', 'Błędny adres e-mail.');
    const validMessage = this.validate(message, 'Proszę wpisać wiadomość',
      `Wiadomość powinna zawierać przynajmniej ${message.minLength} znaków.`);
    if (!validEmail || !validMessage) {
      (validEmail ? message : email).focus();
      return;
    }

    const data = new FormData(this.form);
    if (data.get('protection')) return;
    data.delete('protection');

    this.sending = true;
    const button = event.submitter;
    if (button) button.disabled = true;
    try {
      const response = await fetch(this.form.action, {
        method: this.form.method,
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Formspree rejected the request.');
      this.notify('success', 'Wiadomość została wysłana.');
      this.form.reset();
    } catch {
      this.notify('error', 'Wystąpił problem z wysłaniem wiadomości.');
    } finally {
      this.sending = false;
      if (button) button.disabled = false;
    }
  };
}

customElements.define('contact-form', ContactForm);
