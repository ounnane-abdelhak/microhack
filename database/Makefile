IMAGE_NAME=portflow-db
CONTAINER_NAME=portflow-db-container
VOLUME_NAME=portflow_data_new

# Build the image
build:
	docker build -t $(IMAGE_NAME) .

# Run the container
run:
	@echo "🚀 Starting Database for Portflow..."
	docker run -d \
		--name $(CONTAINER_NAME) \
		-p 5432:5432 \
		-v $(VOLUME_NAME):/var/lib/postgresql/data \
		--restart always \
		$(IMAGE_NAME)
	@echo "✅ Database 'hack_db' running on port 5432"
	@echo "👤 User: portflow / Pass: portflow"

# Stop the container
stop:
	-docker stop $(CONTAINER_NAME)
	-docker rm $(CONTAINER_NAME)

# ⚠️ IMPORTANT: Run this once to delete old data!
clean: stop
	@echo "🗑️  Wiping old database data..."
	docker volume rm $(VOLUME_NAME) || true
	docker volume rm portflow_data || true
	@echo "✨ Ready for a fresh start."
