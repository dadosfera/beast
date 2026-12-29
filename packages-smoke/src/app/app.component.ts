import { Component } from '@angular/core';

@Component({
    selector: 'bs-root',
    template: `Nebular Works!!! <button nbButton status="primary" (click)="count = count + 1">Clicks: {{ count }}</button>`,
    standalone: false
})
export class AppComponent {
  count = 0;
}
