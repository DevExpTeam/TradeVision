use std::{collections::HashMap, mem};

static MAX_CACHE_ENTRIES: usize = 1000;

struct CacheItem<T>(usize, T);

pub struct MemoryCache<T> {
    cache: HashMap<String, CacheItem<T>>,
}

impl<T> Default for MemoryCache<T> {
    fn default() -> Self {
        MemoryCache {
            cache: HashMap::new(),
        }
    }
}

impl<T> MemoryCache<T> {
    pub fn set(&mut self, key: String, value: T) {
        if self.cache.contains_key(&key) {
            if let Some(item) = self.cache.get_mut(&key) {
                item.1 = value;
            }
        } else {
            if self.cache.len() >= MAX_CACHE_ENTRIES {
                // Find the key with the minimum access count
                if let Some(min_key) = self
                    .cache
                    .iter()
                    .min_by_key(|&(_, item)| item.0)
                    .map(|(key, _)| key.clone())
                {
                    info!("removing lowest accessed item ({min_key}) from the cache.");
                    self.cache.remove(&min_key);
                }
            }
            let item = CacheItem(0, value);
            self.cache.insert(key, item);
        }
    }

    pub fn get(&mut self, key: &str) -> Option<&T> {
        if let Some(item) = self.cache.get_mut(key) {
            item.0 += 1;
            Some(&item.1)
        } else {
            None
        }
    }

    pub fn get_size_mb(&self) -> f64 {
        let total_size_bytes: usize = self
            .cache
            .values()
            .map(|item| mem::size_of_val(&item.1))
            .sum();

        // Convert bytes to megabytes
        total_size_bytes as f64 / (1024.0 * 1024.0)
    }
}
