import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("chip-row")
export class ChipRow extends LitElement {
  static styles = css`
    :host { display: block; }
    .row { display: flex; gap: 6px; flex-wrap: nowrap; overflow: hidden; }
    .chip, .more {
      flex: none; white-space: nowrap; padding: 2px 10px;
      border-radius: 999px; background: #e8eefc; font-size: 14px;
    }
    .more { background: #ffe9c7; }
  `;

  @property({ attribute: false }) items: string[] = [];

  render() {
    // TODO: show only the chips that fit on ONE line, then a "+N" chip for the rest.
    // Today every chip is rendered and the overflow is silently clipped.
    return html`<div class="row">
      ${this.items.map((t) => html`<span class="chip">${t}</span>`)}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap { "chip-row": ChipRow }
}
