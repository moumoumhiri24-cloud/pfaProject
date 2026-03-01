import { Routes } from '@angular/router';
import { PackComponent } from './pages/pack/pack.component';
import { AddPackComponent } from './pages/add-pack/add-pack.component';
import { EditPackComponent } from './pages/edit-pack/edit-pack.component';
import { ClientComponent } from './pages/client/client.component';
import { AddClientComponent } from './pages/add-client/add-client.component';
import { EditClientComponent } from './pages/edit-client/edit-client.component';
import { SinginComponent } from './pages/auth/auth/singin/singin.component';
import { FactureClientComponent } from './pages/vente/facture-client/facture-client.component';
import { CreateFactureClientComponent } from './pages/vente/facture-client/create-facture-client/create-facture-client.component';

export const routes: Routes = [
    { path: '', redirectTo: 'signin', pathMatch: 'full' },
  { path: 'pack', component: PackComponent },
    { path: 'add', component: AddPackComponent },
      { path: 'edit/:id', component: EditPackComponent },
  { path: 'client', component: ClientComponent },
  { path: 'addClient', component: AddClientComponent },

  { path: 'editClient/:id', component: EditClientComponent },
  { path: 'signin', component: SinginComponent },

  { path: 'facture-client', component: FactureClientComponent },
  { path: 'vente/facture-client/create-facture-client', component: CreateFactureClientComponent },


];
