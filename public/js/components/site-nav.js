export class SiteNav extends HTMLElement {
  connectedCallback() {
    this.burger = this.querySelector('.navbar-burger');
    this.menu = this.querySelector('.navbar-menu');
    this.burger?.addEventListener('click', this.toggle);
  }

  disconnectedCallback() {
    this.burger?.removeEventListener('click', this.toggle);
  }

  toggle = () => this.setExpanded(this.burger.getAttribute('aria-expanded') !== 'true');

  setExpanded(expanded) {
    this.burger?.classList.toggle('is-active', expanded);
    this.burger?.setAttribute('aria-expanded', String(expanded));
    this.menu?.classList.toggle('is-active', expanded);
  }

  setCurrent(pathname) {
    const normalize = (path) => path.replace(/\/$/, '');
    for (const link of this.querySelectorAll('a[href]')) {
      const current = link.origin === location.origin && normalize(link.pathname) === normalize(pathname);
      link.classList.toggle('is-active', current);
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    this.setExpanded(false);
  }
}

customElements.define('site-nav', SiteNav);
