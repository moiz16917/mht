import { Directive, inject, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { SecurityService } from '../services/security.service';

@Directive({
  selector: '[hasClaim]'
})
export class HasClaimDirective {

  private templateRef = inject<TemplateRef<any>>(TemplateRef);
  private viewContainer = inject(ViewContainerRef);
  private securityService = inject(SecurityService);

    @Input()
    set hasClaim(claimType: any) {
      if (this.securityService.hasClaim(claimType)) {
        // Add template to DOM
        this.viewContainer.createEmbeddedView(this.templateRef);
      } else {
        // Remove template from DOM
        this.viewContainer.clear();
      }
    }

}
