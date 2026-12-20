import { Directive, OnDestroy, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

/** Put on a page's host to tell search engines not to index it (the admin pages are private). */
@Directive({ selector: '[appNoIndex]' })
export class NoIndex implements OnDestroy {
  private readonly meta = inject(Meta);

  constructor() {
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  ngOnDestroy(): void {
    this.meta.removeTag("name='robots'");
  }
}
