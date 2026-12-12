ALTER TABLE egg_farm_sheds
ADD CONSTRAINT fk_egg_farm_sheds_worker_id
FOREIGN KEY (worker_id) REFERENCES users(id)
ON DELETE SET NULL
ON UPDATE CASCADE;
