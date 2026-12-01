export class StatusMessage extends HTMLElement {
  connectedCallback() {
    this.notification = this.querySelector('.notification');
    this.message = this.querySelector('[role="status"]');
    this.button = this.querySelector('.delete');
    this.button?.addEventListener('click', this.hide);
  }

  disconnectedCallback() {
    this.button?.removeEventListener('click', this.hide);
  }

  show({ type, message }) {
    this.notification.classList.toggle('is-success', type === 'success');
    this.notification.classList.toggle('is-danger', type === 'error');
    this.notification.hidden = false;
    this.message.textContent = message;
  }

  hide = () => {
    this.notification.hidden = true;
    this.message.textContent = '';
  };
}

customElements.define('status-message', StatusMessage);
