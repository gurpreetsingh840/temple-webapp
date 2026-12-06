import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';

@Component({
    selector: 'app-anand-karaj',
    standalone: true,
    imports: [CommonModule, PageHeroComponent, RouterLink],
    templateUrl: './anand-karaj.component.html'
})
export class AnandKarajComponent { }
