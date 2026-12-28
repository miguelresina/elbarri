// Cámara de seguimiento con colisión sencilla contra edificios.
export class Camara {
  constructor(camara, mapa) {
    this.cam = camara;
    this.mapa = mapa;
    this.yaw = Math.PI / 2; // dirección de la vista en el mapa (antihorario desde el este)
    this.pitch = 0.3;
    this.dist = 7;
    this.reposo = 10;
  }

  arrastrar(dx, dy) {
    this.yaw -= dx * 0.0065;
    this.pitch = Math.max(-0.32, Math.min(1.25, this.pitch + dy * 0.005));
    this.reposo = 0;
  }

  actualizar(dt, obj) {
    this.reposo += dt;
    // En vehículo, la cámara vuelve detrás tras un momento sin tocarla.
    if (obj.vehiculo && this.reposo > 1.2 && Math.abs(obj.v) > 0.5) {
      const meta = obj.v > -0.5 ? obj.rumbo : obj.rumbo + Math.PI;
      const dif = Math.atan2(Math.sin(meta - this.yaw), Math.cos(meta - this.yaw));
      this.yaw += dif * Math.min(1, dt * 3);
      this.pitch += (0.27 - this.pitch) * Math.min(1, dt * 1.5);
    }
    // Bajo un soportal la cámara se queda baja y cerca, sin meterse en el techo.
    const porche = !obj.vehiculo && this.mapa.porcheEn(obj.x, obj.y);
    const dmax = porche ? 3.2 : obj.dist, alto = porche ? 1.55 : obj.alto;
    const elegido = porche ? Math.max(-0.1, Math.min(0.14, this.pitch)) : this.pitch;
    const cx = Math.cos(this.yaw), cy = Math.sin(this.yaw);
    // Altura del terreno bajo el objetivo, suavizada para que no tiemble.
    const g = this.mapa.alturaEn(obj.x, obj.y);
    this.g = this.g === undefined || Math.abs(g - this.g) > 4 ? g : this.g + (g - this.g) * Math.min(1, dt * 12);
    const base = this.g + alto;
    const tramo = pitch => {
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (let d = 0.6; d <= dmax; d += 0.4) {
        const x = obj.x - cx * cp * (d + 0.3), y = obj.y - cy * cp * (d + 0.3), h = base + sp * d;
        // Margen lateral: balcones, aleros y esquinas sobresalen de la huella.
        for (const [mx, my] of [[0, 0], [-cy * 0.45, cx * 0.45], [cy * 0.45, -cx * 0.45]]) {
          const e = this.mapa.edificioEn(x + mx, y + my);
          if (e && h < e.techo + 0.8) return Math.max(0.8, d - 0.4);
          if (!e && h > this.mapa.alturaEn(x, y) + 2.5 && this.mapa.porcheEn(x + mx, y + my)) return Math.max(0.8, d - 0.4);
        }
        if (sp > 0 && h < this.mapa.alturaEn(x, y) + 0.5) return Math.max(0.8, d - 0.4);
      }
      return dmax;
    };
    // Si una pared tapa, primero se mira desde más arriba y solo después se acerca.
    let pitch = elegido, libre = tramo(pitch);
    // Mejor acercarse que subir: solo se levanta si la pared queda casi encima.
    for (let p = elegido + 0.15; !porche && libre < Math.min(2.8, dmax * 0.45) && p <= (libre < 1.7 ? 1.25 : elegido + 0.75); p += 0.15) {
      const l = tramo(p);
      if (l > libre + 0.3) { libre = l; pitch = p; }
    }
    this.pitchReal = this.pitchReal === undefined ? pitch : this.pitchReal + (pitch - this.pitchReal) * Math.min(1, dt * 6);
    // Se acerca de golpe y se aleja suavemente.
    this.dist = libre < this.dist ? libre : this.dist + (libre - this.dist) * Math.min(1, dt * 3);
    const d = this.dist, cp = Math.cos(this.pitchReal), sp = Math.sin(this.pitchReal);
    const px = obj.x - cx * cp * d, py = obj.y - cy * cp * d;
    this.cam.position.set(px, Math.max(base + sp * d, this.mapa.alturaEn(px, py) + 0.6), -py);
    // Cuanto más cerca o más cenital, más se centra la mirada en la figura.
    const delante = 2 * Math.min(1, d / 6) * Math.max(0, cp);
    this.cam.lookAt(obj.x + cx * delante, base - 0.1 + 0.3 * cp + Math.max(0, -this.pitchReal) * 8, -(obj.y + cy * delante));
  }
}
