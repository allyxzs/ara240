.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara240 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara240 demo

grafico:
	./bin/ara240 grafico assets/grafico.svg

serve:
	./bin/ara240 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara240 grafico /tmp/ara240-grafico-check.svg
	diff assets/grafico.svg /tmp/ara240-grafico-check.svg
	./bin/ara240 demo > /dev/null
	./bin/ara240 analisar exemplo/pauta-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
