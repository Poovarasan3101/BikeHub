import json
import re
from pathlib import Path
from django.core.management.base import BaseCommand
from api.models import Bike


class Command(BaseCommand):
    help = "Seed BikeHub database with the 27 bikes from the frontend catalog."

    def handle(self, *args, **options):
        frontend_bikes = (
            Path(__file__).resolve().parents[5]
            / "frontend"
            / "new_project"
            / "src"
            / "data"
            / "bikes.js"
        )
        if not frontend_bikes.exists():
            self.stderr.write(f"Could not find {frontend_bikes}")
            return

        source = frontend_bikes.read_text(encoding="utf-8")
        match = re.search(r"export const bikes = (\[[\s\S]*?\n\]);", source)
        if not match:
            self.stderr.write("Could not parse bikes array from bikes.js")
            return

        # Convert JS object literal array to valid JSON
        raw = match.group(1)
        raw = re.sub(r"(?<!:)//.*", "", raw)
        raw = re.sub(r"(?<=[\{\s,])([a-zA-Z_][a-zA-Z0-9_]*)\s*:", r'"\1":', raw)
        raw = re.sub(r",\s*([}\]])", r"\1", raw)
        bikes_data = json.loads(raw)

        created_count = 0
        updated_count = 0
        for entry in bikes_data:
            _, created = Bike.objects.update_or_create(
                id=entry["id"],
                defaults={
                    "name": entry["name"],
                    "brand": entry.get("brand", ""),
                    "category": entry.get("category", ""),
                    "price": entry["price"],
                    "numeric_price": entry.get("numericPrice", 0),
                    "rating": str(entry.get("rating", "4.0")),
                    "img": entry["img"],
                    "engine": entry.get("engine", ""),
                    "power": entry.get("power", ""),
                    "torque": entry.get("torque", ""),
                    "mileage": entry.get("mileage", ""),
                    "weight": entry.get("weight", ""),
                    "fuel_capacity": entry.get("fuelCapacity", ""),
                    "transmission": entry.get("transmission", ""),
                    "top_speed": entry.get("topSpeed", ""),
                    "colors": entry.get("colors", []),
                    "description": entry.get("description", ""),
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded BikeHub catalog: {created_count} created, {updated_count} updated."
            )
        )
