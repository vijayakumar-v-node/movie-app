import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './login/login.component';
import { Register} from './register/register.component';

const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register},

  // default route inside auth
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)], // ✅ IMPORTANT
  exports: [RouterModule]
})
export class AuthRoutingModule {}