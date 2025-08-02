package main

import (
	app "server/internal/app"
)

func main() {
	app.CheckEnv()
	app.Run()
}
