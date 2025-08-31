// app/inmuebles/nuevo/page.tsx (Nuevo)

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";


export default function NuevoInmueble() {
	const router = useRouter();
	const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

	// Estado del formulario
	const [form, setForm] = useState({
		ciudad: "",
		habitaciones: 0,
		banos: 0,
		tipo_consignacion: "venta",
		valor_arriendo: "",
		valor_venta: "",
		piscina: false,
		ascensor: false,
		parqueadero: false,
	});

	const [nuevasImagenes, setNuevasImagenes] = useState<File[]>([]);

	// Manejar cambios en inputs y selects
	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, type, value, checked } = e.target as HTMLInputElement;
		setForm({ 
			...form, 
			[name]: type === "checkbox" ? checked : value 
		});
	};

	// Manejar selección de archivos nuevos
	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			setNuevasImagenes([...nuevasImagenes, ...Array.from(e.target.files)]);
		}
	};

	// Eliminar imagen nueva (antes de enviarla al servidor)
	const handleRemoveNewImage = (index: number) => {
		setNuevasImagenes(nuevasImagenes.filter((_, i) => i !== index));
	};

	// Guardar cambios en el inmueble
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const formData = new FormData();
		formData.append("ciudad", form.ciudad);
		formData.append("habitaciones", form.habitaciones.toString());
		formData.append("banos", form.banos.toString());
		formData.append("tipo_consignacion", form.tipo_consignacion);
		formData.append("valor_arriendo", form.valor_arriendo);
		formData.append("valor_venta", form.valor_venta);
		formData.append("piscina", form.piscina ? "1" : "0");
		formData.append("ascensor", form.ascensor ? "1" : "0");
		formData.append("parqueadero", form.parqueadero ? "1" : "0");

		// Adjuntar nuevas imágenes
		nuevasImagenes.forEach((img) => {
			formData.append("imagenes[]", img);
		});

		const res = await fetch(`${API_URL}/api/inmuebles`, {
			method: "POST",
			headers: { "Accept": "application/json", },
			body: formData,
		});

		if (res.ok) {
			router.push("/");
		} else {
			const error = await res.json();
			console.error(error);
			alert("Error creando inmueble");
		}
	};

	return (
		<div className="max-w-12xl mx-8 mt-4 px-4 border border-black rounded-lg shadow bg-white">
			<div className="p-6">
				<div className="mb-6 flex justify-between bg-[#34495e] text-white px-4 py-2 rounded">
					<h1 className="text-2xl font-bold ">Nuevo Inmueble</h1>
				</div>
				
				<form onSubmit={handleSubmit} className="grid grid-cols-12 gap-6">
					{/* Primera columna */}
					<div className="col-span-12 md:col-span-5 space-y-4">
						<label className="flex flex-col max-w-sm max-w-sm">
							<span className="font-medium">Ciudad</span>
							<input 
								type="text" 
								name="ciudad" 
								placeholder="Ciudad" 
								value={form.ciudad} 
								onChange={handleChange} 
								className="border p-2 rounded" 
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Habitaciones</span>
							<input 
								type="number" 
								name="habitaciones" 
								placeholder="Habitaciones" 
								value={form.habitaciones} 
								onChange={handleChange} 
								className="border p-2 rounded" 
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Baños</span>
							<input 
								type="number" 
								name="banos" 
								placeholder="Baños" 
								value={form.banos} 
								onChange={handleChange} 
								className="border p-2 rounded" 
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Tipo de consignación</span>
							<select 
								name="tipo_consignacion" 
								value={form.tipo_consignacion} 
								onChange={handleChange} 
								className="border p-2 rounded"
							>
								<option value="venta">Venta</option>
								<option value="arriendo">Arriendo</option>
							</select>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Valor Arriendo</span>
							<input 
								type="number" 
								name="valor_arriendo" 
								placeholder="Valor Arriendo" 
								value={form.valor_arriendo}
								onChange={handleChange} 
								className="border p-2 rounded" 
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Valor Venta</span>
							<input 
								type="number" 
								name="valor_venta" 
								placeholder="Valor Venta" 
								value={form.valor_venta} 
								onChange={handleChange} 
								className="border p-2 rounded" 
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Extras</span>
							<div className="flex gap-4">
								<label className="flex items-center gap-2">
									<input 
										type="checkbox" 
										name="piscina" 
										checked={form.piscina} 
										onChange={handleChange} 
									/>
									Piscina
								</label>

								<label className="flex items-center gap-2">
									<input 
										type="checkbox" 
										name="ascensor" 
										checked={form.ascensor} 
										onChange={handleChange} 
									/>
									Ascensor
								</label>

								<label className="flex items-center gap-2">
									<input 
										type="checkbox" 
										name="parqueadero" 
										checked={form.parqueadero} 
										onChange={handleChange} 
									/>
									Parqueadero
								</label>
							</div>
						</label>
					</div>

					{/* Segunda columna */}
					<div className="col-span-12 md:col-span-7 space-y-4">
						{/* Mostrar imágenes nuevas */}<label className="flex flex-col">
							<span className="font-medium">Fotos Inmueble</span>
							<div className="flex gap-2 flex-wrap">
								{nuevasImagenes.map((img, i) => (
									<div key={i} className="relative">
										<Image 
											src={URL.createObjectURL(img)} 
											alt="preview" 
											width={128}
											height={128}
											className="object-cover rounded"
											unoptimized 
										/>
										<br />
										<button 
											type="button" 
											onClick={() => handleRemoveNewImage(i)} 
											className="absolute top-0 right-0 bg-red-500 text-white rounded-full px-2"
										>
											✕
										</button>
									</div>
								))}
							</div>

							{/* Subir nuevas imágenes */}
							<input 
								type="file" 
								multiple accept="image/*" 
								onChange={handleFileChange} 
								className="border p-2 rounded" 
							/>
						</label>
					</div>
					
					{/* fila completa para el botón */}
					<div className="col-span-full flex justify-end mt-4 gap-4">
						<button
							type="button"
							className="w-30 bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
							onClick={() => router.back()} // <- si usas Next.js
						>
							Volver
						</button>

						<button
							type="submit"
							className="w-30 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
						>
							Guardar
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
