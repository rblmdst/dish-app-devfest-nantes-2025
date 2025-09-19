import { Component, inject } from '@angular/core';
import { DishApi } from '../../services/dish-api';
import { debounceTime, startWith } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { DishCard } from '../../ui/dish-card/dish-card';

@Component({
  selector: 'app-dish-list',
  imports: [DishCard, ReactiveFormsModule],
  templateUrl: './dish-list.html',
  styleUrl: './dish-list.scss',
})
export class DishList {
  protected title = 'List of dishes';

  protected dishApiService = inject(DishApi);

  protected searchInput = new FormControl<string | null>(null);

  protected errorMessage = 'An error occurred while loading data.';

  private searchInputChanged$ = this.searchInput.valueChanges.pipe(
    debounceTime(300),
    takeUntilDestroyed(),
    startWith(null),
  );

  searchInputChanged = toSignal(this.searchInputChanged$);
  dishesRx = rxResource({
    params: () => this.searchInputChanged(),
    stream: ({ params: searchValue }) => this.dishApiService.getDishes(searchValue),
  });
  protected onDeleteDish(dishId: number) {
    this.dishApiService.deleteDish(dishId).subscribe(() => {
      this.dishesRx.reload()
    });
  }
}
