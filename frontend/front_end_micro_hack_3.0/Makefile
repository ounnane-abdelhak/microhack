
IMAGE_NAME = portflow-frontend
CONTAINER_NAME = frontend-container


build:
	docker build -t $(IMAGE_NAME) .


run:
	@echo "🚀 Starting Frontend on Port 3000..."
	docker run -d \
		--name $(CONTAINER_NAME) \
		-p 3000:3000 \
		-e NEXT_PUBLIC_API_URL=http://localhost:3000 \
		--restart always \
		$(IMAGE_NAME)
	@echo "✅ Frontend is running at http://localhost:3000"

# Stop and remove the container
stop:
	docker rm -f $(CONTAINER_NAME) || true
	@echo "🛑 Frontend stopped."

# View live logs
logs:
	docker logs -f $(CONTAINER_NAME)

# Restart (Stop -> Build -> Run)
restart: stop build run