// Separa las figuras del fondo con Vision (el «copiar sujeto» de macOS). Todo en local.
//   sujeto entrada.png salida.png
// Donde dos figuras distintas se tocan deja una línea transparente, para poder trocearlas después.
import Foundation
import Vision
import CoreImage
import AppKit

let a = CommandLine.arguments
guard a.count == 3, let img = CIImage(contentsOf: URL(fileURLWithPath: a[1])) else { fputs("uso: sujeto entrada.png salida.png\n", stderr); exit(2) }
let peticion = VNGenerateForegroundInstanceMaskRequest()
let manejador = VNImageRequestHandler(ciImage: img)
do {
  try manejador.perform([peticion])
  guard let r = peticion.results?.first else { fputs("sin figuras\n", stderr); exit(3) }
  let w = Int(img.extent.width), h = Int(img.extent.height)
  // Etiqueta de cada píxel: a qué figura pertenece (0 = fondo).
  var etiqueta = [UInt8](repeating: 0, count: w * h)
  for (n, instancia) in r.allInstances.enumerated() {
    let m = try r.generateScaledMaskForImage(forInstances: IndexSet(integer: instancia), from: manejador)
    CVPixelBufferLockBaseAddress(m, .readOnly)
    let fila = CVPixelBufferGetBytesPerRow(m), mw = CVPixelBufferGetWidth(m), mh = CVPixelBufferGetHeight(m)
    let base = CVPixelBufferGetBaseAddress(m)!
    for y in 0..<min(h, mh) {
      let p = base.advanced(by: y * fila).assumingMemoryBound(to: Float32.self)
      for x in 0..<min(w, mw) where p[x] > 0.5 { etiqueta[y * w + x] = UInt8(n + 1) }
    }
    CVPixelBufferUnlockBaseAddress(m, .readOnly)
  }
  // Imagen de salida: color original, transparente en el fondo y en las costuras entre figuras.
  let ctx = CIContext()
  var px = [UInt8](repeating: 0, count: w * h * 4)
  ctx.render(img, toBitmap: &px, rowBytes: w * 4, bounds: CGRect(x: 0, y: 0, width: w, height: h), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  for y in 0..<h {
    for x in 0..<w {
      let e = etiqueta[y * w + x]
      var fuera = e == 0
      if !fuera {
        for (dx, dy) in [(1, 0), (0, 1), (1, 1), (-1, 1)] {
          let nx = x + dx, ny = y + dy
          if nx >= 0 && nx < w && ny < h { let o = etiqueta[ny * w + nx]; if o != 0 && o != e { fuera = true } }
        }
      }
      if fuera { px[(y * w + x) * 4 + 3] = 0 }
    }
  }
  let datos = CFDataCreate(nil, px, px.count)!
  let cg = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                   bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue), provider: CGDataProvider(data: datos)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  let rep = NSBitmapImageRep(cgImage: cg)
  try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
  print("figuras: \(r.allInstances.count)")
} catch { fputs("error: \(error)\n", stderr); exit(1) }
