import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  apiUrl = environment.apiUrl;
  products: any[] = [];
  orders: any[] = [];

  name = '';
  price: number | null = null;
  editingId: string | null = null;
  message = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadOrders();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || 'admin_token';
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    });
  }

  loadProducts(): void {
    this.http.get<any>(`${this.apiUrl}/products`).subscribe({
      next: (res) => {
        this.products = Array.isArray(res) ? res : res.products || [];
      },
      error: (err) => {
        this.message = 'Error al cargar productos: ' + (err.error?.message || err.message);
      }
    });
  }

loadOrders(): void {
    this.http.get<any>(`${this.apiUrl}/orders`).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : res.orders || [];
        this.orders = list.filter((o: any) => {
          const st = String(o.status || '').toLowerCase().trim();
          return st !== 'completado' && st !== 'cancelado';
        });
      },
      error: (err) => {
        this.message = 'Error al cargar pedidos en Angular: ' + (err.error?.message || err.message);
      }
    });
  }

  updateOrderStatus(order: any, status: string): void {
    const id = order._id || order.id;
    if (!id) return;

    this.http
      .patch(`${this.apiUrl}/orders/${id}`, { status }, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.message = `Pedido actualizado a "${status}".`;
          this.loadOrders();
        },
        error: (err) => {
          this.message = 'Error al actualizar pedido: ' + (err.error?.message || err.message);
        }
      });
  }

  deleteOrder(order: any): void {
    const id = order._id || order.id;
    if (!id) return;

    this.http
      .delete(`${this.apiUrl}/orders/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.message = 'Pedido eliminado de la base de datos.';
          this.loadOrders();
        },
        error: (err) => {
          this.message = 'Error al eliminar pedido: ' + (err.error?.message || err.message);
        }
      });
  }

  saveProduct(): void {
    if (!this.name.trim() || this.price === null || Number.isNaN(Number(this.price))) {
      this.message = 'Completa nombre y precio válidos.';
      return;
    }

    const payload = {
      name: this.name.trim(),
      title: this.name.trim(),
      price: Number(this.price)
    };

    if (this.editingId) {
      this.http
        .put(`${this.apiUrl}/products/${this.editingId}`, payload, { headers: this.getHeaders() })
        .subscribe({
          next: () => {
            this.message = 'Producto actualizado.';
            this.resetForm();
            this.loadProducts();
          },
          error: (err) => {
            this.message = 'Error al editar: ' + (err.error?.message || err.message);
          }
        });
    } else {
      this.http
        .post(`${this.apiUrl}/products`, payload, { headers: this.getHeaders() })
        .subscribe({
          next: () => {
            this.message = 'Producto creado.';
            this.resetForm();
            this.loadProducts();
          },
          error: (err) => {
            this.message = 'Error al crear: ' + (err.error?.message || err.message);
          }
        });
    }
  }

  editProduct(p: any): void {
    this.editingId = p._id || p.id;
    this.name = p.name || p.title || '';
    this.price = Number(p.price || 0);
  }

  deleteProduct(p: any): void {
    const id = p._id || p.id;
    this.http
      .delete(`${this.apiUrl}/products/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.message = 'Producto eliminado.';
          this.loadProducts();
        },
        error: (err) => {
          this.message = 'Error al eliminar: ' + (err.error?.message || err.message);
        }
      });
  }

  resetForm(): void {
    this.editingId = null;
    this.name = '';
    this.price = null;
  }
}