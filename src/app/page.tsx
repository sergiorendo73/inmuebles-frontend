// app/page.tsx (principal)

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

interface Imagen {
	id: number;
	url: string;
}

interface Inmueble {
	id: number;
	ciudad: string;
	habitaciones: number;
	banos: number;
	tipo_consignacion: string;
	valor_arriendo: number | null;
	valor_venta: number | null;
	piscina: boolean;
	ascensor: boolean;
	parqueadero: boolean;
	imagenes: Imagen[];
}

export default function HomePage() {
	const [inmuebles, setInmuebles] = useState<Inmueble[]>([]);
	const [loading, setLoading] = useState(true);

	// Filtros
	const [ciudad, setCiudad] = useState("");
	const [habitaciones, setHabitaciones] = useState<string[]>([]);
	const [minValor, setMinValor] = useState("");
	const [maxValor, setMaxValor] = useState("");
	const [piscina, setPiscina] = useState(false);
  	const [ascensor, setAscensor] = useState(false);
  	const [parqueadero, setParqueadero] = useState(false);

	const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

	// Utilidad para formatear en pesos colombianos
	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("es-CO", {
			style: "currency",
			currency: "COP",
			minimumFractionDigits: 0, // sin decimales
		}).format(value);
	};

	const cargarInmuebles = useCallback(async () => {
		try {
			setLoading(true);

			const params = new URLSearchParams();

			if (ciudad) params.append("ciudad", ciudad);
			if (habitaciones.length > 0) params.append("habitaciones", habitaciones.join(","));
			if (minValor) params.append("valor_min", minValor);
			if (maxValor) params.append("valor_max", maxValor);
			if (piscina) params.append("piscina", "1");
			if (ascensor) params.append("ascensor", "1");
			if (parqueadero) params.append("parqueadero", "1");

			const res = await fetch(`${API_URL}/api/inmuebles?${params.toString()}`);

			if (!res.ok) {
				throw new Error(`Error al cargar inmuebles: ${res.status}`);
			}

			const data = await res.json();

			// 🔥 Ordenamos siempre por ID ascendente
			const ordenados = (data.data || data).sort(
				(a: Inmueble, b: Inmueble) => a.id - b.id
			);

			setInmuebles(ordenados);
		} catch (error) {
			console.error(error);
		} finally {
			setLoading(false);
		}
	}, [ciudad, habitaciones, minValor, maxValor, piscina, ascensor, parqueadero, API_URL]);

	useEffect(() => {
		cargarInmuebles();
	}, [cargarInmuebles]);

	const toggleHabitacion = (num: string) => {
		setHabitaciones((prev) =>
			prev.includes(num) ? prev.filter((h) => h !== num) : [...prev, num]
		);
	};

	return (
		<div className="max-w-12xl mx-8 mt-4 px-4 border border-black rounded-lg shadow bg-white">
			<div className="p-6">
				<div className="mb-6 flex justify-between bg-[#34495e] text-white px-4 py-2 rounded">
					<h1 className="text-2xl font-bold ">Inmuebles</h1>
				</div>

				{/* FILTROS + BOTÓN NUEVO */}
				<div className="mb-6 flex justify-between items-start">
					<div className="mb-6 space-y-4 p-4 border rounded bg-gray-50 max-w-lg">
						<div>
							<label className="block text-sm font-medium">Ciudad</label>
							<input
								type="text"
								value={ciudad}
								onChange={(e) => setCiudad(e.target.value.toUpperCase())}
								className="border rounded px-2 py-1 w-100"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium">Número de habitaciones</label>
							<div className="flex gap-2">
								{[1, 2, 3, 4].map((num) => (
									<button
										key={num}
										onClick={() => toggleHabitacion(String(num))}
										className={`px-3 py-1 border rounded ${
										habitaciones.includes(String(num)) ? "bg-blue-500 text-white" : ""}`}
									>
										{num}
									</button>
								))}
							</div>
						</div>

						<div className="flex gap-4">
							<div>
								<label className="block text-sm font-medium">Valor mínimo</label>
								<input
									type="number"
									value={minValor}
									onChange={(e) => setMinValor(e.target.value)}
									className="border rounded px-2 py-1"
								/>
							</div>

							<div>
								<label className="block text-sm font-medium">Valor máximo</label>
								<input
									type="number"
									value={maxValor}
									onChange={(e) => setMaxValor(e.target.value)}
									className="border rounded px-2 py-1"
								/>
							</div>
						</div>

						
						<div className="flex gap-6">
							<label className="flex items-center gap-2">
								<input
									type="checkbox"
									checked={piscina}
									onChange={() => setPiscina(!piscina)}
								/>
								Piscina
							</label>
							<label className="flex items-center gap-2">
								<input
									type="checkbox"
									checked={ascensor}
									onChange={() => setAscensor(!ascensor)}
								/>
								Ascensor
							</label>
							<label className="flex items-center gap-2">
								<input
									type="checkbox"
									checked={parqueadero}
									onChange={() => setParqueadero(!parqueadero)}
								/>
								Parqueadero
							</label>
						</div>

						<button
							onClick={cargarInmuebles}
							className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
						>
							Aplicar filtros
						</button>
					</div>
					{/* Botón nuevo inmueble */}
					<Link
						href="/inmuebles/nuevo"
						className="bg-green-600 text-white h-fit px-4 py-2 rounded hover:bg-green-700 transition"
					>
						Nuevo Inmueble
					</Link>
				</div>
				

				{/* LISTADO */}
				{loading ? (
					<p>Cargando inmuebles...</p>
				) : inmuebles.length === 0 ? (
					<p>No se encontraron inmuebles</p>
				) : (
					<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
						{inmuebles.map((inmueble) => (
							<div 
								key={inmueble.id} 
								// className="border rounded shadow hover:shadow-lg transition p-2"
								className="border rounded shadow hover:shadow-lg transition p-2 flex flex-col justify-between min-h-[350px]"
							>
								<div className="relative w-full h-40">
									<Image
										src={
											inmueble.imagenes && inmueble.imagenes.length > 0
												? `${API_URL}${inmueble.imagenes[0].url}`
												: "/placeholder.png"
										}
										alt={`Inmueble en ${inmueble.ciudad}`}
										fill
										unoptimized
										className="object-cover rounded"
									/>
								</div>

								{/* Contenido */}
								<div className="p-2 flex-1 flex flex-col justify-between">
									<h2 className="font-semibold">{inmueble.ciudad}</h2>
									<p>{inmueble.habitaciones} hab. • {inmueble.banos} baños</p>
									{inmueble.valor_arriendo && (
										<p className="text-blue-600">
											Arriendo: {formatCurrency(inmueble.valor_arriendo)}
										</p>
									)}
									{inmueble.valor_venta && (
										<p className="text-green-600">
											Venta: {formatCurrency(inmueble.valor_venta)}
										</p>
									)}

									<div className="mt-2 text-sm">
										{inmueble.piscina && <span>🏊 Piscina </span>}
										{inmueble.ascensor && <span>🛗 Ascensor </span>}
										{inmueble.parqueadero && <span>🚗 Parqueadero </span>}
									</div>

									{/* Botones */}
									<div className="flex justify-center gap-4 mt-4">
										<Link
											href={`/inmuebles/${inmueble.id}`}
											className="bg-blue-200 text-black  px-2 py-1 rounded w-22 text-center hover:bg-blue-400 transition"
										>
											Ver
										</Link>

										<Link
											href={`/inmuebles/${inmueble.id}/editar`}
											className="bg-blue-200 text-black  px-2 py-1 rounded w-22 text-center hover:bg-blue-400 transition"
										>
											Editar
										</Link>

										<button
											onClick={async () => {
												if (confirm("¿Seguro que deseas eliminar este inmueble?")) {
													const res = await fetch(`${API_URL}/api/inmuebles/${inmueble.id}`, {
														method: "DELETE",
													});
													if (res.ok) {
														setInmuebles(inmuebles.filter((i) => i.id !== inmueble.id));
													} else {
														alert("Error al eliminar");
													}
												}
											}}
											className="bg-blue-200 text-black px-2 py-1 rounded w-22 text-center hover:bg-blue-400 transition"
										>
											Eliminar
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
