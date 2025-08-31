// app/inmuebles/[id]/page.tsx (Ver)

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function InmuebleDetallePage() {
	const params = useParams();
	const id = params?.id;
	const router = useRouter();
	const [inmueble, setInmueble] = useState<Inmueble | null>(null);
	const [loading, setLoading] = useState(true);
	const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";


	// Utilidad para formatear en pesos colombianos
	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("es-CO", {
			style: "currency",
			currency: "COP",
			minimumFractionDigits: 0, // sin decimales
		}).format(value);
	};

	useEffect(() => {
		if (!id) return;
		fetch(`${API_URL}/api/inmuebles/${id}`)
			.then((res) => res.json())
			.then((data) => {
				setInmueble(data);
				setLoading(false);
			});
	}, [id, API_URL]);

	if (loading) return <p className="p-4">Cargando detalle...</p>;
	if (!inmueble) return <p className="p-4">Inmueble no encontrado</p>;

	return (
		<div className="max-w-12xl mx-8 mt-4 px-4 border border-black rounded-lg shadow bg-white">
			<div className="p-6">
				<div className="mb-6 flex justify-between bg-[#34495e] text-white px-4 py-2 rounded">
					<h1 className="text-2xl font-bold ">Detalle del Inmueble</h1>
				</div>

				<div className="flex gap-6 text-sm">
					<p><strong>Ciudad:</strong> {inmueble.ciudad}</p>
					<p><strong>Habitaciones:</strong> {inmueble.habitaciones}</p>
					<p><strong>Baños:</strong> {inmueble.banos}</p>
					<p><strong>Tipo:</strong> {inmueble.tipo_consignacion}</p>
				
					{inmueble.valor_arriendo && (
						<p><strong>Arriendo:</strong> {formatCurrency(inmueble.valor_arriendo)}</p>
					)}

					{inmueble.valor_venta && (
						<p><strong>Venta:</strong> {formatCurrency(inmueble.valor_venta)}</p>
					)}

				{/* Extras */}
				<h3 className="font-semibold  mb-2">Extras:</h3>
				
					<span><strong>Piscina:</strong> {inmueble.piscina ? "Sí" : "No"}</span>
					<span><strong>Ascensor:</strong> {inmueble.ascensor ? "Sí" : "No"}</span>
					<span><strong>Parqueadero:</strong> {inmueble.parqueadero ? "Sí" : "No"}</span>
				</div>
				
				<h2 className="text-xl font-semibold mt-4 mb-2">Imágenes</h2>
				<div className="grid grid-cols-4 gap-4">
					{inmueble.imagenes?.map((img) => (
						<div key={img.id} className="relative w-full h-80">
							<Image
								src={`${API_URL}${img.url}`}
								alt={`Imagen del inmueble ${inmueble.id}`}
								fill
								unoptimized
								className="object-cover rounded shadow"
								sizes="(max-width: 768px) 100vw,
										(max-width: 1200px) 50vw,
										33vw"
								priority
							/>
						</div>
					))}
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
				</div>
			</div>
		</div>
	);
}
