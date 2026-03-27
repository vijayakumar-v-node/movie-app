import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Login } from './login/login.component';
import { Register } from './register/register.component';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthRoutingModule }  from './auth-routing.module'

@NgModule({
  declarations: [Login, Register],
  imports: [CommonModule, ReactiveFormsModule, AuthRoutingModule],
})
export class AuthModule {}
