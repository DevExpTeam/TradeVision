from itertools import islice

def chunkify(iterable, size):
    iterator = iter(iterable)
    return iter(lambda: list(islice(iterator, size)), [])
