import { Component, inject, linkedSignal, signal } from '@angular/core';
import { of } from 'rxjs';

import { CountryListComponent } from '../../components/country-list/country-list.component';
import { Region } from '../../interfaces/region.type';
import { rxResource } from '@angular/core/rxjs-interop';

import { CountryService } from '../../services/country.service';
import { ActivatedRoute, Router } from '@angular/router';


function validateQueryParam(queryParam: string): Region{
  queryParam = queryParam.toLowerCase();

  const validRegions: Record<string, Region> = {
    'africa' : 'Africa',
    'americas' : 'Americas',
    'antarctic' : 'Antarctic',
    'asia' : 'Asia',
    'europe' : 'Europe',
    'oceania' : 'Oceania'
  }

  return validRegions[queryParam] ?? 'Americas'
}


@Component({
  selector: 'app-by-region-page',
  imports: [CountryListComponent],
  templateUrl: './by-region-page.component.html',
})
export class ByRegionPageComponent {

  countryService = inject(CountryService)

  public regions: Region[] = [
    'Africa',
    'Americas',
    'Antarctic',
    'Asia',
    'Europe',
    'Oceania'
  ];

  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);

  queryParam = this.activatedRoute.snapshot.queryParamMap.get('region') ?? '';

  selectedRegion = linkedSignal<Region>(() => validateQueryParam(this.queryParam));

  countryResource = rxResource({
    request: () => ({ region: this.selectedRegion() }),
    loader: ( { request} ) => {
      if( !request.region ) return of([]);

        this.router.navigate(['country/by-region'], {
          queryParams: {
            query: request.region,
          }
        })

        return this.countryService.searchByRegion(request.region)
    }
  })
}
