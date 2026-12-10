from django.core.management.base import BaseCommand

from api.database_setup import (
    create_platform_admin_from_environment,
    initialize_postgresql_database,
    seed_demo_questions,
)


class Command(BaseCommand):
    help = "Create or safely update the platform tables in PostgreSQL."

    def add_arguments(self, parser):
        parser.add_argument(
            "--seed-demo-data",
            action="store_true",
            help="Load the bundled SSC CHSL practice questions.",
        )

    def handle(self, *args, **options):
        initialize_postgresql_database()
        if options["seed_demo_data"]:
            count = seed_demo_questions()
            self.stdout.write(f"Loaded {count} demo questions.")
        if create_platform_admin_from_environment():
            self.stdout.write("Configured the platform administrator account.")
        self.stdout.write(self.style.SUCCESS("Platform PostgreSQL schema is ready."))
