// app/inmuebles/[id]/editar/page.tsx (Editar)

"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";

// Definimos el tipo de las imágenes que vienen desde la API
interface Imagen {
	id: number;
	inmueble_id: number;
	url: string;
	created_at: string;
	updated_at: string;
};

export default function EditarInmueble() {
	const router = useRouter();
	const params = useParams(); 
	const id = params?.id;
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
  	const [imagenesExistentes, setImagenesExistentes] = useState<Imagen[]>([]);

	// Manejar cambios en inputs y selects
	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	// Manejar selección de archivos nuevos
	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
		setNuevasImagenes([...nuevasImagenes, ...Array.from(e.target.files)]);
		}
	};

	// Eliminar imagen existente (se quitará del listado pero no del servidor todavía)
	const handleRemoveExistingImage = (index: number) => {
		setImagenesExistentes(imagenesExistentes.filter((_, i) => i !== index));
	};

	// Eliminar imagen nueva (antes de enviarla al servidor)
	const handleRemoveNewImage = (index: number) => {
		setNuevasImagenes(nuevasImagenes.filter((_, i) => i !== index));
	};

	// Manejo de los adicionales
	const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setForm({ ...form, [e.target.name]: e.target.checked });
	};

	// Guardar cambios en el inmueble
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const formData = new FormData();
		Object.entries(form).forEach(([key, value]) => {
			if (typeof value === "boolean") {
				formData.append(key, value ? "1" : "0");
			} else {
				formData.append(key, value.toString());
			}
		});

		// Mantener imágenes que quedan
		formData.append(
			"imagenes_existentes", 
			JSON.stringify(imagenesExistentes.map(img => img.id))
		);

		// Adjuntar nuevas imágenes
		nuevasImagenes.forEach((img) => {
			formData.append("imagenes[]", img);
		});

		// Aquí agregas el "truco" para que Laravel entienda PUT
  		formData.append("_method", "PUT");

		const res = await fetch(`${API_URL}/api/inmuebles/${id}`, {
			method: "POST",
			// headers: { "Content-Type": "application/json" },
			// body: JSON.stringify(formData),
			headers: { "Accept": "application/json", },
			body: formData,
		});

		if (res.ok) {
			router.push("/");
		} else {
			alert("Error actualizando inmueble");
		}
	};

	// Cargar datos actuales del inmueble
	useEffect(() => {
		if (!id) return;

		fetch(`${API_URL}/api/inmuebles/${id}`)
			.then((res) => res.json())
			.then((data) => {
				setForm({
					ciudad: data.ciudad || "",
					habitaciones: data.habitaciones || 0,
					banos: data.banos || 0,
					tipo_consignacion: data.tipo_consignacion || "venta",
					valor_arriendo: data.valor_arriendo ?? "",
					valor_venta: data.valor_venta ?? "",
					piscina: data.piscina === 1 || data.piscina === true,      
					ascensor: data.ascensor === 1 || data.ascensor === true,
					parqueadero: data.parqueadero === 1 || data.parqueadero === true,
				});
				
				// Si el backend devuelve URLs de imágenes guardadas
				setImagenesExistentes(data.imagenes || []);
			});
	}, [id, API_URL]);

	return (
		<div className="max-w-12xl mx-8 mt-4 px-4 border border-black rounded-lg shadow bg-white">
			<div className="p-6">
				<div className="mb-6 flex justify-between bg-[#34495e] text-white px-4 py-2 rounded">
					<h1 className="text-2xl font-bold ">Editar Inmueble</h1>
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
								className="border rounded px-2 py-1 h-9"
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
								className="border rounded px-2 py-1 h-9"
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
								className="border rounded px-2 py-1 h-9"
							/>
						</label>

						<label className="flex flex-col max-w-sm">
							<span className="font-medium">Tipo de consignación</span>
							<select
								name="tipo_consignacion"
								value={form.tipo_consignacion}
								onChange={handleChange}
								className="border rounded px-2 py-1 h-9"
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
								className="border rounded px-2 py-1 h-9"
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
								className="border rounded px-2 py-1 h-9"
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
										onChange={handleCheckboxChange}
										className="w-4 h-4"
									/>
										Piscina
								</label>

								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										name="ascensor"
										checked={form.ascensor}
										onChange={handleCheckboxChange}
										className="w-4 h-4"
									/>
										Ascensor
								</label>

								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										name="parqueadero"
										checked={form.parqueadero}
										onChange={handleCheckboxChange}
										className="w-4 h-4"
									/>
										Parqueadero
								</label>
							</div>
						</label>
					</div>

					{/* Segunda columna */}
					<div className="col-span-12 md:col-span-7 space-y-4">
						{/* Mostrar imágenes existentes */}
						<label className="flex flex-col">
							<span className="font-medium">Fotos Inmueble</span>
							<div className="flex gap-2 flex-wrap">
								{imagenesExistentes.map((img) => (
									<div key={img.id} className="relative">
									<Image
										src={img.url.startsWith("http") ? img.url : `${API_URL}${img.url}`}  
										alt="inmueble"
										width={240}
										height={240}
										className="object-cover rounded"
										unoptimized
									/>
									<br />
									<button
										type="button"
										onClick={() => handleRemoveExistingImage(img.id)}
										className="absolute top-0 right-0 bg-red-500 text-white rounded-full px-2"
									>
										✕
									</button>
									</div>
								))}
							</div>

							{/* Mostrar imágenes nuevas */}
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
								className="border rounded px-2 py-1 h-9" 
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
							Actualizar
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
