import Foundation
import CoreImage
import CoreImage.CIFilterBuiltins
import Vision

let args = Array(CommandLine.arguments.dropFirst())
if args.isEmpty || args.count % 2 != 0 {
  fputs("Usage: swift vision-matting.swift <in1> <out1> [<in2> <out2> ...]\n", stderr)
  exit(1)
}

if #available(macOS 14.0, *) {
  let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
  let ciContext = CIContext(options: [.workingColorSpace: colorSpace, .outputColorSpace: colorSpace])

  var i = 0
  while i < args.count {
    let inPath = args[i]
    let outPath = args[i + 1]
    i += 2

    let inURL = URL(fileURLWithPath: inPath)
    let outURL = URL(fileURLWithPath: outPath)

    guard let rawInput = CIImage(contentsOf: inURL, options: [.applyOrientationProperty: true]) else {
      fputs("Failed to load image: \(inPath)\n", stderr)
      exit(2)
    }

    let handler = VNImageRequestHandler(ciImage: rawInput, options: [:])
    let request = VNGenerateForegroundInstanceMaskRequest()
    do {
      try handler.perform([request])
      guard let result = request.results?.first else {
        fputs("No foreground instance detected: \(inPath)\n", stderr)
        exit(3)
      }
      let maskBuffer = try result.generateScaledMaskForImage(
        forInstances: result.allInstances,
        from: handler
      )
      var maskCI = CIImage(cvPixelBuffer: maskBuffer)
      if maskCI.extent.size != rawInput.extent.size || maskCI.extent.origin != rawInput.extent.origin {
        let sx = rawInput.extent.width / max(1, maskCI.extent.width)
        let sy = rawInput.extent.height / max(1, maskCI.extent.height)
        maskCI = maskCI
          .transformed(by: CGAffineTransform(translationX: -maskCI.extent.origin.x, y: -maskCI.extent.origin.y))
          .transformed(by: CGAffineTransform(scaleX: sx, y: sy))
          .transformed(by: CGAffineTransform(translationX: rawInput.extent.origin.x, y: rawInput.extent.origin.y))
      }

      let blend = CIFilter.blendWithMask()
      blend.inputImage = rawInput
      blend.backgroundImage = CIImage(color: .clear).cropped(to: rawInput.extent)
      blend.maskImage = maskCI

      guard let outputCI = blend.outputImage?.cropped(to: rawInput.extent) else {
        fputs("Failed to composite masked output: \(inPath)\n", stderr)
        exit(4)
      }

      let outDir = outURL.deletingLastPathComponent()
      try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
      try ciContext.writePNGRepresentation(of: outputCI, to: outURL, format: .RGBA8, colorSpace: colorSpace)
      print("[vision] \(inURL.lastPathComponent) -> \(outURL.lastPathComponent)")
    } catch {
      fputs("Vision matting failed for \(inPath): \(error)\n", stderr)
      exit(5)
    }
  }
} else {
  fputs("macOS 14.0+ required for VNGenerateForegroundInstanceMaskRequest\n", stderr)
  exit(6)
}
