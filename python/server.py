#!/usr/bin/env python3

from claws import Claws
from gpiozero import Button, LED
from time import sleep

import asyncio
import logging
import multiprocessing as mp
import subprocess

logging_format = "%(asctime)s\t%(levelname)s\t%(message)s"
logging_level = logging.INFO
logfile = "/home/pi/candyinator/logs/server.log"
logging.basicConfig(format=logging_format, filename=logfile,
                    level=logging_level, datefmt="%Y-%m-%d %H:%M:%S")
logging.info("*** Starting server.py ***")

ws = Claws()
verbose = False

light_pins = {
    "RED": 5,
    "YELLOW": 13,
    "GREEN": 19,
    "BLUE": 6
}

lights = {
    "RED": LED(light_pins["RED"]),
    "BLUE": LED(light_pins["BLUE"]),
    "YELLOW": LED(light_pins["YELLOW"]),
    "GREEN": LED(light_pins["GREEN"])
}

button_hold_time = 0.25
red_button = Button(pin=12, hold_time=button_hold_time)
blue_button = Button(pin=16, hold_time=button_hold_time)
yellow_button = Button(pin=20, hold_time=button_hold_time)
green_button = Button(pin=21, hold_time=button_hold_time)

self_destruct_button = Button(pin=4)

def flash_lights_loop(q):
    all_lights_on = True
    blink_color = None
    sleep_time = 0.2
    while True:
        for color in light_pins:
            light = lights[color]
            while (q.qsize() > 0):
                q_text = q.get()
                command, value = q_text.split('-')
                if verbose:
                    print(f"Command={command}  Value={value}")
                if command == 'lights':
                    if value == 'off':
                        all_lights_on = False
                    if value == 'on':
                        all_lights_on = True
                if command == 'blink':
                    sleep_time = .1
                    blink_color = value
                    light.on()
                if command == 'reset':
                    blink_color = None
                    all_lights_on = True
                    sleep_time = 0.2
                if command == 'dispense':
                    print("*** Activating motor")
                    logging.info(f'Motor activated')
                    subprocess.Popen(['python3', '/home/pi/candyinator/python/rotate-motor-90.py'])
            if all_lights_on or color == blink_color:
                light.on()
            sleep(sleep_time)
            light.off()

def screen_ready(_):
    if verbose:
        print("*** App loaded ***")
    q.put('lights-on')

def reset_board(_):
    q.put("reset-board")

def dispense_candy(_):
    q.put("dispense-candy")

async def main():
    ws.on("screen-ready", screen_ready)
    ws.on("reset-board", reset_board)
    ws.on("dispense-candy", dispense_candy)
    await ws.start()

def button_pressed(color):
    logging.info(f'Button Color\t{color}')
    if verbose:
        print(f"{color} button pressed")
    q.put('lights-off')
    q.put('blink-' + color)
    ws.emit("button-pressed", color)

def red_button_pressed():
    button_pressed("RED")

def blue_button_pressed():
    button_pressed("BLUE")

def yellow_button_pressed():
    button_pressed("YELLOW")

def green_button_pressed():
    button_pressed("GREEN")

def self_destruct_pressed():
    logging.info(f'Self Destruct Button Pressed')
    ws.emit("self-destruct", True)

red_button.when_pressed = red_button_pressed
blue_button.when_pressed = blue_button_pressed
yellow_button.when_pressed = yellow_button_pressed
green_button.when_pressed = green_button_pressed
self_destruct_button.when_pressed = self_destruct_pressed

mp.set_start_method('fork')
q = mp.Queue()
p = mp.Process(target=flash_lights_loop, args=(q,))
p.start()
asyncio.run(main())
