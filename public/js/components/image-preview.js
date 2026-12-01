export class ImagePreview extends HTMLElement {
  connectedCallback() {
    this.trigger = this.querySelector('[data-preview-open]');
    this.modal = this.querySelector('.modal');
    this.trigger?.addEventListener('click', this.open);
    this.modal?.addEventListener('click', this.close);
    this.modal?.addEventListener('keydown', this.handleKey);
  }

  disconnectedCallback() {
    this.trigger?.removeEventListener('click', this.open);
    this.modal?.removeEventListener('click', this.close);
    this.modal?.removeEventListener('keydown', this.handleKey);
    this.modal?.classList.remove('is-active');
  }

  open = (event) => {
    if (!this.modal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.modal.classList.add('is-active');
    this.modal.focus();
  };

  close = () => {
    this.modal.classList.remove('is-active');
    this.trigger.focus();
  };

  handleKey = (event) => {
    if (event.key === 'Escape') this.close();
    if (event.key === 'Tab') event.preventDefault();
  };
}

customElements.define('image-preview', ImagePreview);
